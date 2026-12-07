use std::{
    fs,
    io::{Cursor, Read},
    path::{Path, PathBuf},
};
use tauri::{AppHandle, Manager, Runtime, http::Response};

mod map;

const MANIFEST_URL: &str = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const TEX_PREFIX: &str = "assets/minecraft/textures/";
// Súbelo cuando cambie la lista KEEP para que la app vuelva a extraer las texturas.
const TEX_REV: u32 = 2;
const KEEP: &[&str] = &[
    "item/",
    "block/",
    "entity/villager/",
    "entity/zombie_villager/",
    "entity/shield/",
    "gui/title/background/",
];

fn tex_dir<R: Runtime>(app: &AppHandle<R>) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|d| d.join("mc"))
        .map_err(|e| e.to_string())
}

/// Se asegura de que las texturas de `version` están en la carpeta de datos de la app.
/// Si no, descarga el client.jar oficial de Mojang y extrae solo las texturas que se usan.
#[tauri::command]
async fn ensure_textures(app: AppHandle, version: String) -> Result<(), String> {
    let dir = tex_dir(&app)?;
    let stamp = format!("{version}|{TEX_REV}");
    let current = fs::read_to_string(dir.join("version.txt")).unwrap_or_default();
    if current.trim() == stamp {
        return Ok(());
    }

    // El texto del error lo enseña la pantalla de carga debajo de su propio mensaje (ya traducido).
    let err = |e: reqwest::Error| e.to_string();
    // Sin límite total (el client.jar pesa unos 30 MB y hay conexiones lentas), pero si la conexión
    // no responde o se queda parada, falla en vez de dejar la app cargando para siempre.
    let client = reqwest::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .read_timeout(std::time::Duration::from_secs(30))
        .build()
        .map_err(err)?;
    let manifest: serde_json::Value = client
        .get(MANIFEST_URL)
        .send()
        .await
        .map_err(err)?
        .json()
        .await
        .map_err(err)?;
    let version_url = manifest["versions"]
        .as_array()
        .and_then(|vs| vs.iter().find(|v| v["id"] == version.as_str()))
        .and_then(|v| v["url"].as_str())
        .ok_or(format!("{version} is not in the Mojang version list"))?
        .to_string();
    let meta: serde_json::Value = client
        .get(version_url)
        .send()
        .await
        .map_err(err)?
        .json()
        .await
        .map_err(err)?;
    let jar_url = meta["downloads"]["client"]["url"]
        .as_str()
        .ok_or("client.jar URL missing")?
        .to_string();
    let jar = client
        .get(jar_url)
        .send()
        .await
        .map_err(err)?
        .bytes()
        .await
        .map_err(err)?;

    let out = dir.clone();
    tauri::async_runtime::spawn_blocking(move || extract_textures(&jar, &out))
        .await
        .map_err(|e| e.to_string())??;

    // El panorama de la pantalla de título no va en el jar (allí es de 1x1), se baja del índice de recursos.
    let index: serde_json::Value = client
        .get(
            meta["assetIndex"]["url"]
                .as_str()
                .ok_or("asset index URL missing")?,
        )
        .send()
        .await
        .map_err(err)?
        .json()
        .await
        .map_err(err)?;
    for i in 0..4 {
        let key = format!("minecraft/textures/gui/title/background/panorama_{i}.png");
        let Some(hash) = index["objects"][&key]["hash"].as_str() else {
            continue;
        };
        let url = format!(
            "https://resources.download.minecraft.net/{}/{}",
            &hash[..2],
            hash
        );
        let png = client
            .get(url)
            .send()
            .await
            .map_err(err)?
            .bytes()
            .await
            .map_err(err)?;
        let dest = dir.join(format!("gui/title/background/panorama_{i}.png"));
        if let Some(parent) = dest.parent() {
            fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        fs::write(dest, png).map_err(|e| e.to_string())?;
    }
    fs::write(dir.join("version.txt"), stamp).map_err(|e| e.to_string())
}

fn extract_textures(jar: &[u8], dir: &Path) -> Result<(), String> {
    let io = |e: std::io::Error| e.to_string();
    let _ = fs::remove_dir_all(dir);
    let mut zip = zip::ZipArchive::new(Cursor::new(jar)).map_err(|e| e.to_string())?;
    for i in 0..zip.len() {
        let mut file = zip.by_index(i).map_err(|e| e.to_string())?;
        let name = file.name().to_string();
        let Some(rel) = name.strip_prefix(TEX_PREFIX) else {
            continue;
        };
        if !rel.ends_with(".png") || rel.contains("..") || !KEEP.iter().any(|k| rel.starts_with(k))
        {
            continue;
        }
        let dest = dir.join(rel);
        if let Some(parent) = dest.parent() {
            fs::create_dir_all(parent).map_err(io)?;
        }
        let mut buf = Vec::with_capacity(file.size() as usize);
        file.read_to_end(&mut buf).map_err(io)?;
        fs::write(dest, buf).map_err(io)?;
    }
    Ok(())
}

// ---------- Atajo global para mostrar u ocultar la app (funciona aunque estés en el juego) ----------

const HOTKEY: &str = "CommandOrControl+Shift+M";

// Si la ventana está delante, la oculta; si no, la saca y le da el foco.
#[cfg(desktop)]
fn toggle_main(app: &tauri::AppHandle) {
    use tauri::Manager;
    let Some(w) = app.get_webview_window("main") else { return };
    let visible = w.is_visible().unwrap_or(false);
    let minimized = w.is_minimized().unwrap_or(false);
    let focused = w.is_focused().unwrap_or(false);
    if visible && !minimized && focused {
        let _ = w.hide();
    } else {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

// Activa o desactiva el atajo (lo llama el menú de ajustes y el arranque de la app).
#[tauri::command]
fn set_hotkey(app: tauri::AppHandle, enabled: bool) -> Result<(), String> {
    #[cfg(desktop)]
    {
        use tauri_plugin_global_shortcut::GlobalShortcutExt;
        let gs = app.global_shortcut();
        let on = gs.is_registered(HOTKEY);
        if enabled && !on {
            gs.register(HOTKEY).map_err(|e| e.to_string())?;
        } else if !enabled && on {
            gs.unregister(HOTKEY).map_err(|e| e.to_string())?;
        }
    }
    let _ = (app, enabled);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // Sirve las texturas descargadas en http://mc.localhost/<ruta> (mc://localhost en macOS/Linux).
        .register_uri_scheme_protocol("mc", |ctx, request| {
            let path = request.uri().path().trim_start_matches('/').to_string();
            let file = tex_dir(ctx.app_handle())
                .ok()
                .filter(|_| !path.contains(".."))
                .map(|d| d.join(&path));
            match file.and_then(|f| fs::read(f).ok()) {
                Some(bytes) => Response::builder()
                    .header("Content-Type", "image/png")
                    .header("Access-Control-Allow-Origin", "*")
                    .header("Cache-Control", "max-age=31536000")
                    .body(bytes)
                    .unwrap(),
                None => Response::builder().status(404).body(Vec::new()).unwrap(),
            }
        })
        .invoke_handler(tauri::generate_handler![
            ensure_textures,
            set_hotkey,
            map::map_biome_info,
            map::map_tile,
            map::map_structures,
            map::map_strongholds,
            map::map_spawn,
            map::map_slime,
            map::map_seed_value,
        ])
        .setup(|app| {
            // Abrir con Windows (se activa desde el menú de ajustes).
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_autostart::init(
                tauri_plugin_autostart::MacosLauncher::LaunchAgent,
                None,
            ))?;
            #[cfg(desktop)]
            app.handle().plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_handler(|app, _shortcut, event| {
                        if event.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                            toggle_main(app);
                        }
                    })
                    .build(),
            )?;
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
