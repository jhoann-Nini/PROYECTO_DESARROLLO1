package com.example.backend.repository;

import com.example.backend.entity.ResenaEtiqueta;
import com.example.backend.entity.ResenaEtiquetaId;
import org.springframework.data.jpa.repository.JpaRepository;

/** Etiquetas de cada reseña (migración 039). Se usa desde la fase 3. */
public interface ResenaEtiquetaRepository extends JpaRepository<ResenaEtiqueta, ResenaEtiquetaId> {
}
