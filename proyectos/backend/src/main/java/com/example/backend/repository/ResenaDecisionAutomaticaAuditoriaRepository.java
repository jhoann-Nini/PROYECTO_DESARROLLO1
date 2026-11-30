package com.example.backend.repository;

import com.example.backend.entity.ResenaDecisionAutomaticaAuditoria;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResenaDecisionAutomaticaAuditoriaRepository
        extends JpaRepository<ResenaDecisionAutomaticaAuditoria, Long> {

    List<ResenaDecisionAutomaticaAuditoria>
        findByResenaIdResenaOrderByFechaEventoDescIdEventoDesc(Long idResena);
}
