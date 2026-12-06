package com.example.backend.service;

import com.example.backend.dto.DistribucionPuntuacionResenas;
import com.example.backend.dto.ResumenExperienciaProductoResponse;
import com.example.backend.repository.ResenaRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Fase 1 del comparador con experiencia de usuarios: resume las reseñas
 * válidas de cada producto (distribución, media, puntuación ajustada y límite
 * inferior). Es la única fuente de esas cifras: la usan el comparador y el
 * ranking de mejor valorados.
 */
@Service
public class ExperienciaProductoService {

    private final ResenaRepository resenaRepository;

    public ExperienciaProductoService(ResenaRepository resenaRepository) {
        this.resenaRepository = resenaRepository;
    }

    /** Productos con al menos una reseña válida, ordenados por id. */
    @Transactional(readOnly = true)
    public List<ResumenExperienciaProductoResponse> resumir() {
        List<DistribucionPuntuacionResenas> filas = resenaRepository.findDistribucionPuntuacionesValidas();

        Map<Long, long[]> porProducto = new HashMap<>();
        Map<Long, Long> categoriaDe = new HashMap<>();
        Map<Long, LocalDateTime> fechaDe = new HashMap<>();
        Map<Long, long[]> porCategoria = new HashMap<>();
        for (DistribucionPuntuacionResenas fila : filas) {
            Integer puntuacion = fila.puntuacion();
            if (puntuacion == null || puntuacion < 1 || puntuacion > CalificacionAjustada.NIVELES) {
                continue; // el CHECK de la base lo impide; se ignora por seguridad
            }
            int indice = puntuacion - 1;
            porProducto.computeIfAbsent(fila.idProducto(), id -> new long[CalificacionAjustada.NIVELES])[indice] += fila.cantidad();
            porCategoria.computeIfAbsent(fila.idCategoria(), id -> new long[CalificacionAjustada.NIVELES])[indice] += fila.cantidad();
            categoriaDe.put(fila.idProducto(), fila.idCategoria());
            fechaDe.merge(fila.idProducto(), fila.fechaMasReciente(),
                    (a, b) -> a == null ? b : (b == null || a.isAfter(b) ? a : b));
        }

        Map<Long, double[]> previaDe = new HashMap<>();
        porCategoria.forEach((idCategoria, distribucion) ->
                previaDe.put(idCategoria, CalificacionAjustada.previaDeCategoria(distribucion)));

        List<ResumenExperienciaProductoResponse> resultado = new ArrayList<>();
        porProducto.forEach((idProducto, distribucion) -> {
            long cantidad = Arrays.stream(distribucion).sum();
            long suma = 0;
            for (int i = 0; i < distribucion.length; i++) {
                suma += (i + 1) * distribucion[i];
            }
            CalificacionAjustada.Resultado ajuste = CalificacionAjustada.calcular(
                    distribucion, previaDe.get(categoriaDe.get(idProducto)));
            resultado.add(new ResumenExperienciaProductoResponse(
                    idProducto,
                    cantidad,
                    redondear((double) suma / cantidad, 2),
                    redondear(ajuste.puntuacion(), 4),
                    redondear(ajuste.limiteInferior(), 4),
                    Arrays.stream(distribucion).boxed().toList(),
                    fechaDe.get(idProducto),
                    CalificacionAjustada.VERSION_FORMULA));
        });
        resultado.sort(Comparator.comparing(ResumenExperienciaProductoResponse::idProducto));
        return resultado;
    }

    private static double redondear(double valor, int decimales) {
        return BigDecimal.valueOf(valor).setScale(decimales, RoundingMode.HALF_UP).doubleValue();
    }
}
