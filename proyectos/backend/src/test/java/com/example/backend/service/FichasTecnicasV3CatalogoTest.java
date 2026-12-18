package com.example.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * Valida con el validador del backend las fichas V3 del catálogo que cargan las
 * migraciones 035 a 038 y 041 (proyectos/fixtures/fichas-v3). El frontend valida los
 * mismos archivos en fichasTecnicasV3Catalogo.test.ts.
 */
class FichasTecnicasV3CatalogoTest {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final TypeReference<Map<String, Object>> FICHA = new TypeReference<>() {};

    private static Path raiz() {
        Path raiz = Path.of("../fixtures/fichas-v3");
        return Files.isDirectory(raiz) ? raiz : Path.of("proyectos/fixtures/fichas-v3");
    }

    @ParameterizedTest(name = "{0}: {1} fichas V3 válidas")
    @CsvSource({"celulares, 27", "tablets, 25", "portatiles, 27", "auriculares, 27"})
    void todasLasFichasDeLaCategoriaSonV3Validas(String categoria, int total) throws Exception {
        List<Path> archivos;
        try (Stream<Path> listado = Files.list(raiz().resolve(categoria))) {
            archivos = listado.filter(p -> p.toString().endsWith(".json")).sorted().toList();
        }
        assertEquals(total, archivos.size(), "número de fichas de " + categoria);
        for (Path archivo : archivos) {
            Map<String, Object> ficha = MAPPER.readValue(Files.readString(archivo), FICHA);
            assertEquals(FichaTecnicaV3Dispatcher.Route.V3, FichaTecnicaV3Dispatcher.validateAndRoute(ficha), archivo.toString());
            assertEquals(categoria, ficha.get("categoria"), archivo.toString());
        }
    }
}
