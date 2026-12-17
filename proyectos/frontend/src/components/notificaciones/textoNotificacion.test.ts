import { describe, expect, it } from "vitest";
import type { NotificacionComunidad } from "@/types/notificaciones";
import { enlaceNotificacion, textoNotificacion } from "./textoNotificacion";

function n(extra: Partial<NotificacionComunidad>): NotificacionComunidad {
  return {
    idNotificacion: 1, tipo: "RESPUESTA_PUBLICACION", leida: false, fecha: "2026-11-29T10:00:00", cantidad: 1,
    idPublicacion: 4, idRespuesta: 9, titulo: "Qué portátil compro", actor: "Luis", resultadoReporte: null,
    disponible: true, ...extra,
  };
}

describe("textoNotificacion", () => {
  it("respuestas", () => {
    expect(textoNotificacion(n({}))).toBe("Luis respondió tu publicación «Qué portátil compro»");
    expect(textoNotificacion(n({ tipo: "RESPUESTA_RESPUESTA" }))).toBe("Luis respondió tu respuesta en «Qué portátil compro»");
  });

  it("«Me gusta» en singular y plural, en publicación o respuesta", () => {
    expect(textoNotificacion(n({ tipo: "REACCION_AGRUPADA", idRespuesta: null, actor: null })))
      .toBe("A alguien le gustó tu publicación «Qué portátil compro»");
    expect(textoNotificacion(n({ tipo: "REACCION_AGRUPADA", cantidad: 3, idRespuesta: null, actor: null })))
      .toBe("A 3 personas les gustó tu publicación «Qué portátil compro»");
    expect(textoNotificacion(n({ tipo: "REACCION_AGRUPADA", actor: null })))
      .toBe("A alguien le gustó tu respuesta en «Qué portátil compro»");
    expect(textoNotificacion(n({ tipo: "REACCION_AGRUPADA", cantidad: 2, actor: null })))
      .toBe("A 2 personas les gustó tu respuesta en «Qué portátil compro»");
  });

  it("actividad del hilo en singular y plural", () => {
    expect(textoNotificacion(n({ tipo: "ACTIVIDAD_HILO", idRespuesta: null, actor: null })))
      .toBe("Hay una respuesta nueva en «Qué portátil compro»");
    expect(textoNotificacion(n({ tipo: "ACTIVIDAD_HILO", cantidad: 4, idRespuesta: null, actor: null })))
      .toBe("Hay 4 respuestas nuevas en «Qué portátil compro»");
  });

  it("reporte resuelto según el resultado", () => {
    expect(textoNotificacion(n({ tipo: "REPORTE_RESUELTO", resultadoReporte: "ACEPTADO", actor: null })))
      .toBe("Revisamos tu reporte sobre «Qué portátil compro»: tomamos medidas.");
    expect(textoNotificacion(n({ tipo: "REPORTE_RESUELTO", resultadoReporte: "RECHAZADO", actor: null })))
      .toBe("Revisamos tu reporte sobre «Qué portátil compro»: no incumple las normas.");
  });

  it("reporte resuelto sobre contenido que ya no está disponible conserva el resultado", () => {
    const base = { tipo: "REPORTE_RESUELTO" as const, disponible: false, titulo: null, actor: null, idPublicacion: null, idRespuesta: null };
    expect(textoNotificacion(n({ ...base, resultadoReporte: "ACEPTADO" })))
      .toBe("Revisamos un reporte tuyo: tomamos medidas.");
    expect(textoNotificacion(n({ ...base, resultadoReporte: "RECHAZADO" })))
      .toBe("Revisamos un reporte tuyo: no incumple las normas.");
  });

  it("reseña revisada: aprobada lleva al producto y rechazada al perfil", () => {
    const base = { tipo: "RESENA_REVISADA" as const, titulo: "Galaxy S25", actor: null, idPublicacion: null, idRespuesta: null, idProducto: 8 };
    const aprobada = n({ ...base, resultadoResena: "APROBADA" });
    expect(textoNotificacion(aprobada)).toBe("Aprobamos tu reseña de «Galaxy S25»: ya es pública.");
    expect(enlaceNotificacion(aprobada)).toBe("/productos/8");
    const rechazada = n({ ...base, resultadoResena: "RECHAZADA" });
    expect(textoNotificacion(rechazada)).toBe("No publicamos tu reseña de «Galaxy S25». En tu perfil puedes ver el motivo y apelar.");
    expect(enlaceNotificacion(rechazada)).toBe("/perfil");
    const eliminada = n({ ...base, disponible: false, titulo: null, idProducto: null, resultadoResena: "APROBADA" });
    expect(textoNotificacion(eliminada)).toBe("Revisamos una reseña tuya y la aprobamos.");
    expect(enlaceNotificacion(eliminada)).toBeNull();
  });

  it("no disponible", () => {
    expect(textoNotificacion(n({ disponible: false, titulo: null, actor: null, idPublicacion: null })))
      .toBe("Este contenido ya no está disponible.");
  });

  it("enlace a la publicación, o null si no está disponible", () => {
    expect(enlaceNotificacion(n({}))).toBe("/comunidad/publicacion/4");
    expect(enlaceNotificacion(n({ disponible: false, idPublicacion: null }))).toBeNull();
  });
});
