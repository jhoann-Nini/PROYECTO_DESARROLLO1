package com.example.backend.repository;

import com.example.backend.entity.ResenaEtiqueta;
import com.example.backend.entity.ResenaEtiquetaId;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Etiquetas de cada reseña (migración 039, fase 3). */
public interface ResenaEtiquetaRepository extends JpaRepository<ResenaEtiqueta, ResenaEtiquetaId> {

    /** Etiquetas de varias reseñas en una sola consulta, en el orden de la categoría. */
    @Query("SELECT re FROM ResenaEtiqueta re JOIN FETCH re.etiqueta e " +
        "WHERE re.resena.idResena IN :ids ORDER BY e.orden ASC, e.idEtiqueta ASC")
    List<ResenaEtiqueta> findConEtiquetaByResenas(@Param("ids") Collection<Long> ids);
}
