package com.example.backend.repository;

import com.example.backend.dto.ConteoEtiquetasAspecto;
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

    /**
     * Fase 4: etiquetas de reseñas válidas agrupadas por producto, aspecto y
     * polaridad. Mismo predicado de reseña válida que
     * {@code ResenaRepository.findDistribucionPuntuacionesValidas}; las
     * etiquetas desactivadas no cuentan (D10).
     */
    @Query("SELECT new com.example.backend.dto.ConteoEtiquetasAspecto(" +
        "r.producto.idProducto, e.aspecto, e.polaridad, COUNT(re)) " +
        "FROM ResenaEtiqueta re JOIN re.resena r JOIN re.etiqueta e " +
        "WHERE r.estado = true " +
        "AND r.ocultaPorModeracion = false " +
        "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
        "AND r.producto.estado = true " +
        "AND r.usuario.estado = true " +
        "AND e.activa = true " +
        "GROUP BY r.producto.idProducto, e.aspecto, e.polaridad")
    List<ConteoEtiquetasAspecto> findConteosEtiquetasValidas();
}
