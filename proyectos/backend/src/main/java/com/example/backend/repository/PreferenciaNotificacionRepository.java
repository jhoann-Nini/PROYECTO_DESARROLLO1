package com.example.backend.repository;

import com.example.backend.entity.PreferenciaNotificacion;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Preferencias de notificación (migración 032); sin fila rigen los valores por defecto. */
public interface PreferenciaNotificacionRepository extends JpaRepository<PreferenciaNotificacion, Long> {

  /**
   * Quienes activaron la actividad en hilos (desactivada por defecto), entre los dados. Ordenados: dos
   * respuestas simultáneas en el mismo hilo registran en el mismo orden y no se interbloquean.
   */
  @Query("SELECT p.idUsuario FROM PreferenciaNotificacion p WHERE p.idUsuario IN :ids AND p.actividadHilo = TRUE"
    + " ORDER BY p.idUsuario")
  List<Long> conActividadHilo(@Param("ids") Collection<Long> ids);
}
