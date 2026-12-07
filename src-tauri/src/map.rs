// Comandos del mapa de semilla. Por debajo usa cubiomes (C), compilado en build.rs.
use serde::{Deserialize, Serialize};
use std::ffi::{CStr, CString, c_char, c_int};
use tauri::ipc::Response;

#[repr(C)]
struct CbGen {
    _private: [u8; 0],
}

unsafe extern "C" {
    fn cb_mc(version: *const c_char) -> c_int;
    fn cb_new(mc: c_int, seed: u64, dim: c_int, large: c_int) -> *mut CbGen;
    fn cb_free(c: *mut CbGen);
    fn cb_biomes(
        c: *mut CbGen,
        scale: c_int,
        x: c_int,
        z: c_int,
        w: c_int,
        h: c_int,
        y: c_int,
        out: *mut u8,
    ) -> c_int;
    fn cb_colors(out: *mut u8);
    fn cb_biome_name(mc: c_int, id: c_int) -> *const c_char;
    fn cb_structures(
        c: *mut CbGen,
        stype: c_int,
        x0: c_int,
        z0: c_int,
        x1: c_int,
        z1: c_int,
        xs: *mut c_int,
        zs: *mut c_int,
        max: c_int,
    ) -> c_int;
    fn cb_strongholds(c: *mut CbGen, xs: *mut c_int, zs: *mut c_int, max: c_int) -> c_int;
    fn cb_spawn(c: *mut CbGen, x: *mut c_int, z: *mut c_int);
    fn cb_slime(seed: u64, cx: c_int, cz: c_int) -> c_int;
}

/// Parámetros que identifican un mundo.
#[derive(Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct World {
    seed: String,
    version: String,
    dim: i32,
    large_biomes: bool,
}

/// Generador de cubiomes que se libera solo al salir de ámbito.
struct Gen {
    ptr: *mut CbGen,
    mc: c_int,
}
unsafe impl Send for Gen {}

impl Drop for Gen {
    fn drop(&mut self) {
        unsafe { cb_free(self.ptr) }
    }
}

/// La semilla como la interpreta Minecraft: un número, o si es texto, su hashCode de Java.
pub fn parse_seed(s: &str) -> u64 {
    let s = s.trim();
    if let Ok(n) = s.parse::<i64>() {
        return n as u64;
    }
    let mut h: i32 = 0;
    for c in s.encode_utf16() {
        h = h.wrapping_mul(31).wrapping_add(c as i32);
    }
    h as i64 as u64
}

fn mc_version(v: &str) -> Result<c_int, String> {
    let cs = CString::new(v).map_err(|e| e.to_string())?;
    let mc = unsafe { cb_mc(cs.as_ptr()) };
    if mc <= 0 {
        Err(format!("Versión no soportada: {v}"))
    } else {
        Ok(mc)
    }
}

fn make_gen(w: &World, dim: i32) -> Result<Gen, String> {
    let mc = mc_version(&w.version)?;
    let ptr = unsafe { cb_new(mc, parse_seed(&w.seed), dim, w.large_biomes as c_int) };
    if ptr.is_null() {
        return Err("Sin memoria".into());
    }
    Ok(Gen { ptr, mc })
}

async fn blocking<T: Send + 'static>(
    f: impl FnOnce() -> Result<T, String> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f)
        .await
        .map_err(|e| e.to_string())?
}

/// Colores de los biomas (256 x RGB) y sus nombres internos para una versión.
#[derive(Serialize)]
pub struct BiomeInfo {
    colors: Vec<u8>,
    names: Vec<Option<String>>,
}

#[tauri::command]
pub fn map_biome_info(version: String) -> Result<BiomeInfo, String> {
    let mc = mc_version(&version)?;
    let mut colors = vec![0u8; 768];
    unsafe { cb_colors(colors.as_mut_ptr()) };
    let names = (0..256)
        .map(|id| {
            let p = unsafe { cb_biome_name(mc, id) };
            if p.is_null() {
                None
            } else {
                Some(unsafe { CStr::from_ptr(p) }.to_string_lossy().into_owned())
            }
        })
        .collect();
    Ok(BiomeInfo { colors, names })
}

/// Biomas de un trozo cuadrado del mapa: devuelve size*size ids (un byte cada uno).
#[tauri::command]
pub async fn map_tile(
    world: World,
    scale: i32,
    x: i32,
    z: i32,
    size: i32,
) -> Result<Response, String> {
    let bytes = blocking(move || {
        let g = make_gen(&world, world.dim)?;
        let mut out = vec![0u8; (size * size) as usize];
        // Altura a la que se miran los biomas: nivel del mar (en 1.18+ cambian con la altura).
        let y = if scale == 1 { 63 } else { 63 / 4 };
        let err = unsafe { cb_biomes(g.ptr, scale, x, z, size, size, y, out.as_mut_ptr()) };
        if err != 0 {
            return Err("No se pudieron generar los biomas".into());
        }
        Ok(out)
    })
    .await?;
    Ok(Response::new(bytes))
}

#[derive(Serialize)]
pub struct Found {
    t: i32,
    x: i32,
    z: i32,
}

/// Estructuras de los tipos pedidos dentro de un rectángulo (en bloques).
#[tauri::command]
pub async fn map_structures(
    world: World,
    types: Vec<i32>,
    x0: i32,
    z0: i32,
    x1: i32,
    z1: i32,
) -> Result<Vec<Found>, String> {
    blocking(move || {
        let g = make_gen(&world, world.dim)?;
        const MAX: usize = 4096;
        let (mut xs, mut zs) = (vec![0; MAX], vec![0; MAX]);
        let mut out = Vec::new();
        for t in types {
            let n = unsafe {
                cb_structures(
                    g.ptr,
                    t,
                    x0,
                    z0,
                    x1,
                    z1,
                    xs.as_mut_ptr(),
                    zs.as_mut_ptr(),
                    MAX as c_int,
                )
            };
            for i in 0..n as usize {
                out.push(Found {
                    t,
                    x: xs[i],
                    z: zs[i],
                });
            }
        }
        Ok(out)
    })
    .await
}

#[tauri::command]
pub async fn map_strongholds(world: World, max: i32) -> Result<Vec<(i32, i32)>, String> {
    blocking(move || {
        let g = make_gen(&world, 0)?;
        let (mut xs, mut zs) = (vec![0; max as usize], vec![0; max as usize]);
        let n = unsafe { cb_strongholds(g.ptr, xs.as_mut_ptr(), zs.as_mut_ptr(), max) };
        Ok((0..n as usize).map(|i| (xs[i], zs[i])).collect())
    })
    .await
}

#[tauri::command]
pub async fn map_spawn(world: World) -> Result<(i32, i32), String> {
    blocking(move || {
        let g = make_gen(&world, 0)?;
        let (mut x, mut z) = (0, 0);
        unsafe { cb_spawn(g.ptr, &mut x, &mut z) };
        let _ = g.mc;
        Ok((x, z))
    })
    .await
}

/// Slime chunks de un área de chunks: un byte por chunk (1 = slime chunk).
#[tauri::command]
pub fn map_slime(seed: String, cx: i32, cz: i32, w: i32, h: i32) -> Response {
    let s = parse_seed(&seed);
    let mut out = Vec::with_capacity((w * h) as usize);
    for z in 0..h {
        for x in 0..w {
            out.push(unsafe { cb_slime(s, cx + x, cz + z) } as u8);
        }
    }
    Response::new(out)
}

/// La semilla numérica que usa el juego (por si se escribió como texto).
#[tauri::command]
pub fn map_seed_value(seed: String) -> String {
    (parse_seed(&seed) as i64).to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn world(dim: i32) -> World {
        World {
            seed: "12345".into(),
            version: "1.21 WD".into(),
            dim,
            large_biomes: false,
        }
    }

    #[test]
    fn genera_mapa() {
        let w = world(0);
        let g = make_gen(&w, 0).unwrap();
        let t = std::time::Instant::now();
        let mut out = vec![0u8; 128 * 128];
        let err = unsafe { cb_biomes(g.ptr, 4, 0, 0, 128, 128, 15, out.as_mut_ptr()) };
        assert_eq!(err, 0);
        let distinct: std::collections::BTreeSet<u8> = out.iter().copied().collect();
        println!(
            "tile 128x128 escala 4: {:?}, biomas distintos {:?}",
            t.elapsed(),
            distinct
        );

        let t = std::time::Instant::now();
        let (mut xs, mut zs) = (vec![0; 512], vec![0; 512]);
        let n = unsafe {
            cb_structures(
                g.ptr,
                5,
                -5000,
                -5000,
                5000,
                5000,
                xs.as_mut_ptr(),
                zs.as_mut_ptr(),
                512,
            )
        };
        println!(
            "aldeas en 10000x10000: {n} en {:?}, primera {:?}",
            t.elapsed(),
            (xs[0], zs[0])
        );
        assert!(n > 0);

        let t = std::time::Instant::now();
        let n = unsafe { cb_strongholds(g.ptr, xs.as_mut_ptr(), zs.as_mut_ptr(), 3) };
        println!(
            "{n} fortalezas en {:?}: {:?}",
            t.elapsed(),
            (0..n as usize).map(|i| (xs[i], zs[i])).collect::<Vec<_>>()
        );

        let t = std::time::Instant::now();
        let (mut x, mut z) = (0, 0);
        unsafe { cb_spawn(g.ptr, &mut x, &mut z) };
        println!("spawn ({x}, {z}) en {:?}", t.elapsed());
        assert_eq!(parse_seed("hola"), 3208380u64);
    }
}

#[cfg(test)]
mod render_test {
    use super::*;

    // Dibuja 6144x6144 bloques alrededor de 0,0 (escala 16) y guarda biomas + aldeas + fortalezas para revisarlo a ojo.
    #[test]
    #[ignore]
    fn render_png() {
        let w = World {
            seed: "12345".into(),
            version: "1.21 WD".into(),
            dim: 0,
            large_biomes: false,
        };
        let g = make_gen(&w, 0).unwrap();
        let n = 384;
        let mut ids = vec![0u8; n * n];
        unsafe {
            cb_biomes(
                g.ptr,
                16,
                -(n as i32) / 2,
                -(n as i32) / 2,
                n as i32,
                n as i32,
                15,
                ids.as_mut_ptr(),
            )
        };
        let mut col = vec![0u8; 768];
        unsafe { cb_colors(col.as_mut_ptr()) };
        let mut rgb = Vec::with_capacity(n * n * 3);
        for id in &ids {
            rgb.extend_from_slice(&col[*id as usize * 3..*id as usize * 3 + 3]);
        }
        let out = std::env::var("RENDER_OUT").unwrap();
        std::fs::write(format!("{out}/biomes.rgb"), rgb).unwrap();
        let half = (n as i32) * 8;
        let (mut xs, mut zs) = (vec![0; 4096], vec![0; 4096]);
        let mut lines = String::new();
        for (t, name) in [
            (5, "aldea"),
            (9, "mansion"),
            (8, "monumento"),
            (1, "piramide"),
        ] {
            let k = unsafe {
                cb_structures(
                    g.ptr,
                    t,
                    -half,
                    -half,
                    half,
                    half,
                    xs.as_mut_ptr(),
                    zs.as_mut_ptr(),
                    4096,
                )
            };
            for i in 0..k as usize {
                lines += &format!("{name} {} {}\n", xs[i], zs[i]);
            }
        }
        let k = unsafe { cb_strongholds(g.ptr, xs.as_mut_ptr(), zs.as_mut_ptr(), 3) };
        for i in 0..k as usize {
            lines += &format!("fortaleza {} {}\n", xs[i], zs[i]);
        }
        std::fs::write(format!("{out}/structs.txt"), lines).unwrap();
    }
}

#[cfg(test)]
mod versions_test {
    use super::*;

    // Cada versión que ofrece la app (src/lib/version.ts -> cubiomes) tiene que generar biomas y estructuras
    // en las tres dimensiones. Imprime cuántas estructuras de cada tipo salen para ver cuáles no existen.
    #[test]
    fn todas_las_versiones() {
        let types: [(i32, i32); 19] = [
            (0, 5), (0, 1), (0, 2), (0, 3), (0, 4), (0, 10), (0, 9), (0, 8), (0, 13), (0, 24), (0, 23), (0, 7),
            (0, 6), (0, 14), (0, 11), (-1, 18), (-1, 19), (-1, 12), (1, 20),
        ];
        for v in ["1.20", "1.21.1", "1.21.3", "1.21 WD"] {
            let mc = unsafe { cb_mc(CString::new(v).unwrap().as_ptr()) };
            assert!(mc > 0, "versión {v} no reconocida");
            let mut line = format!("{v} (mc {mc}):");
            for dim in [0, -1, 1] {
                let w = World { seed: "12345".into(), version: v.into(), dim, large_biomes: false };
                let g = make_gen(&w, dim).unwrap();
                let mut out = vec![0u8; 64 * 64];
                let err = unsafe { cb_biomes(g.ptr, 16, -32, -32, 64, 64, 15, out.as_mut_ptr()) };
                assert_eq!(err, 0, "{v} dim {dim}: biomas");
                let (mut xs, mut zs) = (vec![0; 4096], vec![0; 4096]);
                for (d, t) in types.iter().filter(|(d, _)| *d == dim) {
                    let n = unsafe { cb_structures(g.ptr, *t, -6000, -6000, 6000, 6000, xs.as_mut_ptr(), zs.as_mut_ptr(), 4096) };
                    line += &format!(" {d}/{t}={n}");
                }
            }
            println!("{line}");
        }
    }
}
