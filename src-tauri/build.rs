fn main() {
    // cubiomes (https://github.com/Cubitect/cubiomes, licencia MIT): generación de biomas y estructuras de Minecraft.
    // Siempre se compila optimizado, aunque la app esté en modo debug, porque si no el mapa va muy lento.
    let files = [
        "biomenoise.c",
        "biomes.c",
        "finders.c",
        "generator.c",
        "layers.c",
        "noise.c",
        "quadbase.c",
        "util.c",
    ];
    let mut build = cc::Build::new();
    for f in files {
        build.file(format!("cubiomes/{f}"));
    }
    build
        .file("native/cbwrap.c")
        .include("cubiomes")
        .opt_level(3)
        .warnings(false)
        .compile("cubiomes");
    println!("cargo:rerun-if-changed=cubiomes");
    println!("cargo:rerun-if-changed=native");

    tauri_build::build()
}
