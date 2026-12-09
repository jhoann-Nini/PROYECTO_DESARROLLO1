package com.example.backend.repository;

import com.example.backend.entity.AspectoExperiencia;
import com.example.backend.entity.EtiquetaExperiencia;
import com.example.backend.entity.PolaridadEtiqueta;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EtiquetaExperienciaRepository extends JpaRepository<EtiquetaExperiencia, Long> {

    /** Lista de administración; {@code idCategoria} y {@code activa} son opcionales. */
    @EntityGraph(attributePaths = {"categoria", "creadaPor", "desactivadaPor"})
    @Query("SELECT e FROM EtiquetaExperiencia e " +
        "WHERE (:idCategoria IS NULL OR e.categoria.idCategoria = :idCategoria) " +
        "AND (:activa IS NULL OR e.activa = :activa) " +
        "ORDER BY e.categoria.idCategoria ASC, e.orden ASC, e.idEtiqueta ASC")
    List<EtiquetaExperiencia> buscar(@Param("idCategoria") Long idCategoria, @Param("activa") Boolean activa);

    List<EtiquetaExperiencia> findByCategoriaIdCategoriaAndActivaTrueOrderByOrdenAscIdEtiquetaAsc(Long idCategoria);

    boolean existsByCategoriaIdCategoriaAndAspectoAndPolaridadAndActivaTrue(
        Long idCategoria, AspectoExperiencia aspecto, PolaridadEtiqueta polaridad);

    List<EtiquetaExperiencia> findByCategoriaIdCategoria(Long idCategoria);

    /** Fase 3: etiquetas de una categoría por clave (activas o no), para validar una reseña. */
    List<EtiquetaExperiencia> findByCategoriaIdCategoriaAndClaveIn(Long idCategoria, Collection<String> claves);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM EtiquetaExperiencia e WHERE e.idEtiqueta = :id")
    Optional<EtiquetaExperiencia> findByIdForUpdate(@Param("id") Long id);
}
