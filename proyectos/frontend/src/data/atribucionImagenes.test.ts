import { describe, expect, it } from "vitest";
import {
  ATRIBUCIONES_IMAGENES,
  obtenerAtribucionImagen,
} from "./atribucionImagenes";

describe("atribuciones de imágenes del catálogo", () => {
  it("registra veinticuatro fotografías con procedencia, autoría y licencia identificadas", () => {
    expect(ATRIBUCIONES_IMAGENES).toHaveLength(24);
    for (const imagen of ATRIBUCIONES_IMAGENES) {
      expect(imagen.urlImagen).toMatch(/^https:\/\//);
      expect(imagen.paginaOrigen).toMatch(/^https:\/\//);
      expect(imagen.fuente.trim()).not.toBe("");
      expect(imagen.autor.trim()).not.toBe("");
      expect(["CC BY-SA 4.0", "CC BY 4.0", "CC BY-ND 2.0", "CC0 1.0"]).toContain(imagen.licencia);
      expect(imagen.urlLicencia).toMatch(/^https:\/\/creativecommons\.org\/(licenses|publicdomain)\//);
      expect(imagen.cambios.trim()).not.toBe("");
    }
  });

  it("solo devuelve atribución para una URL registrada exactamente", () => {
    expect(obtenerAtribucionImagen(ATRIBUCIONES_IMAGENES[0].urlImagen)?.autor).toBe("Dinkun Chen");
    expect(obtenerAtribucionImagen("https://images.unsplash.com/foto-generica")).toBeNull();
    expect(obtenerAtribucionImagen(null)).toBeNull();
  });

  it("registra Nothing Phone (2a) Special Edition con CC BY 4.0", () => {
    const special = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "RuinDig/Yuki Uchida");
    expect(special?.licencia).toBe("CC BY 4.0");
    expect(special?.nota).toContain("no acredita");
  });

  it("mantiene intacta la fotografía Sony bajo CC BY-ND 2.0", () => {
    const sony = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.fuente === "Flickr");
    expect(sony?.licencia).toBe("CC BY-ND 2.0");
    expect(sony?.titulo).toBe("SONY Noise Canceling Headphone WH-1000XM5");
    expect(sony?.cambios).toContain("sin modificaciones");
  });

  it("registra Samsung Galaxy A55 5G con CC BY-SA 4.0", () => {
    const a55 = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Captainmorlypogi1959");
    expect(a55?.licencia).toBe("CC BY-SA 4.0");
    expect(a55?.paginaOrigen).toContain("Samsung_Galaxy_A55_5G_2024");
  });

  it("registra iPhone 13 con CC BY-SA 4.0", () => {
    const iphone = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Kskhh");
    expect(iphone?.licencia).toBe("CC BY-SA 4.0");
    expect(iphone?.nota).toContain("128 GB");
  });

  it("registra Xiaomi 14T Pro con CC BY-SA 4.0", () => {
    const xiaomi14t = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.paginaOrigen === "https://commons.wikimedia.org/wiki/File:Xiaomi_14T_Pro.jpg");
    expect(xiaomi14t?.autor).toBe("Petar Milošević");
    expect(xiaomi14t?.licencia).toBe("CC BY-SA 4.0");
  });

  it("registra Nothing Ear (a) Black Edition con CC BY 4.0", () => {
    const earA = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.paginaOrigen.includes("Nothing-Tokyo-2024-04-18_151"));
    expect(earA?.autor).toBe("RuinDig/Yuki Uchida");
    expect(earA?.licencia).toBe("CC BY 4.0");
    expect(earA?.nota).toContain("acabado Black Edition");
  });

  it("registra Xiaomi 14 Ultra con licencia CC0 1.0", () => {
    const xiaomi = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "DUSOAM 68 HNWUA");
    expect(xiaomi?.licencia).toBe("CC0 1.0");
    expect(xiaomi?.urlLicencia).toBe("https://creativecommons.org/publicdomain/zero/1.0/");
    expect(xiaomi?.nota).toContain("16GB + 512GB");
  });

  it("registra iPhone 15 Pro Max con CC BY-SA 4.0", () => {
    const iphone = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Kyu3");
    expect(iphone?.licencia).toBe("CC BY-SA 4.0");
    expect(iphone?.paginaOrigen).toContain("IPhone_15_Pro_Max");
  });

  it("registra Galaxy S25 Ultra con CC BY-SA 4.0", () => {
    const s25 = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.paginaOrigen.includes("Samsung_Galaxy_S25_Ultra_2025"));
    expect(s25?.autor).toBe("Captainmorlypogi1959");
    expect(s25?.licencia).toBe("CC BY-SA 4.0");
  });

  it("registra OnePlus 13 con CC BY-SA 4.0", () => {
    const oneplus = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Maksdroider" && imagen.paginaOrigen.includes("OnePlus_13_back"));
    expect(oneplus?.licencia).toBe("CC BY-SA 4.0");
    expect(oneplus?.nota).toContain("Black Eclipse");
  });

  it("registra Redmi Note 14 Pro+ con CC BY-SA 4.0", () => {
    const redmi = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Maksdroider");
    expect(redmi?.licencia).toBe("CC BY-SA 4.0");
    expect(redmi?.paginaOrigen).toContain("Redmi_Note_14_ProPlus");
    expect(redmi?.nota).toContain("no especifica color");
  });

  it("registra las miniaturas de 1280 px de las fotos nuevas de 2026", () => {
    const nuevas: Array<[string, string, string]> = [
      ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Sage_iPhone_17_%28cropped%29.jpg/1280px-Sage_iPhone_17_%28cropped%29.jpg", "Ahmad Ali Karim", "CC0 1.0"],
      ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/IPhone_18_Pro_-_black_01.jpg/1280px-IPhone_18_Pro_-_black_01.jpg", "Farragutful", "CC BY-SA 4.0"],
      ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/IPad_mini_%28A20_Pro%29.jpg/1280px-IPad_mini_%28A20_Pro%29.jpg", "茅野ふたば", "CC BY-SA 4.0"],
      ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/MacBook_Neo-5595.jpg/1280px-MacBook_Neo-5595.jpg", "GodeNehler", "CC BY-SA 4.0"],
    ];
    for (const [url, autor, licencia] of nuevas) {
      const atribucion = obtenerAtribucionImagen(url);
      expect(atribucion?.autor).toBe(autor);
      expect(atribucion?.licencia).toBe(licencia);
      expect(atribucion?.cambios).toContain("1280 px");
    }
  });

  it("documenta que la fotografía de Ear (2) muestra el acabado transparente blanco", () => {
    const ear = ATRIBUCIONES_IMAGENES.find((imagen) => imagen.autor === "Ganesh Mohan T");
    expect(ear?.nota).toContain("Transparent White");
  });
});
