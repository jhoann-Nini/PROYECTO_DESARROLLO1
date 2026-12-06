package com.example.backend.controller;

import com.example.backend.dto.ResumenExperienciaProductoResponse;
import com.example.backend.service.ExperienciaProductoService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Experiencia de usuarios por producto para el comparador (fase 1).
 * Público: lo cubre la regla {@code GET /api/productos/**} de SecurityConfig.
 */
@RestController
@RequestMapping("/api/productos")
public class ExperienciaProductoController {

    private final ExperienciaProductoService experienciaProductoService;

    public ExperienciaProductoController(ExperienciaProductoService experienciaProductoService) {
        this.experienciaProductoService = experienciaProductoService;
    }

    /** Resumen de las reseñas válidas de todos los productos que tienen alguna. */
    @GetMapping("/resumen-experiencia")
    public List<ResumenExperienciaProductoResponse> resumirExperiencia() {
        return experienciaProductoService.resumir();
    }
}
