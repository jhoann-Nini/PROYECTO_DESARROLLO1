// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { almacenSesion, recordarSesion } from "./almacenSesion";

describe("almacén de la sesión", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("por defecto y al recordar, la sesión queda en el navegador", () => {
    almacenSesion.setItem("sb", "a");
    expect(localStorage.getItem("sb")).toBe("a");
    recordarSesion(false);
    recordarSesion(true);
    almacenSesion.setItem("sb", "b");
    expect(localStorage.getItem("sb")).toBe("b");
    expect(sessionStorage.getItem("sb")).toBeNull();
  });

  it("sin recordar, solo queda en la pestaña y borra la sesión guardada antes", () => {
    almacenSesion.setItem("sb", "anterior");
    recordarSesion(false);
    almacenSesion.setItem("sb", "nueva");
    expect(localStorage.getItem("sb")).toBeNull();
    expect(almacenSesion.getItem("sb")).toBe("nueva");
  });

  it("cerrar sesión la quita de los dos sitios", () => {
    localStorage.setItem("sb", "a");
    sessionStorage.setItem("sb", "b");
    almacenSesion.removeItem("sb");
    expect(almacenSesion.getItem("sb")).toBeNull();
  });
});
