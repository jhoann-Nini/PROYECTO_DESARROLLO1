package com.example.backend.service;

import com.example.backend.entity.Resena;
import com.example.backend.entity.ResenaDecisionAutomaticaAuditoria;
import com.example.backend.repository.ResenaDecisionAutomaticaAuditoriaRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Persiste la decisión automática en la misma transacción que la reseña. */
@Service
public class RegistroDecisionModeracionService {

    public static final String VERSION_REGLAS = "resena-hybrid-v1";

    private final ResenaDecisionAutomaticaAuditoriaRepository repository;
    private final ObjectMapper objectMapper;
    private final JdbcTemplate jdbcTemplate;

    public RegistroDecisionModeracionService(
            ResenaDecisionAutomaticaAuditoriaRepository repository,
            ObjectMapper objectMapper,
            JdbcTemplate jdbcTemplate) {
        this.repository = repository;
        this.objectMapper = objectMapper;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public void registrar(Resena resena, DecisionModeracionResena decision) {
        if (resena == null || resena.getIdResena() == null || decision == null) {
            throw new IllegalArgumentException("La reseña persistida y la decisión son obligatorias.");
        }

        ResenaDecisionAutomaticaAuditoria evento = new ResenaDecisionAutomaticaAuditoria();
        evento.setResena(resena);
        evento.setNivelRiesgo(decision.riesgo().name());
        evento.setEstadoResultante(decision.estado().name());
        evento.setEtapa(decision.etapa());
        evento.setMotivosJson(serializarMotivos(decision));
        evento.setSegundaValidacionSuperada(decision.segundaValidacionSuperada());
        evento.setVersionReglas(VERSION_REGLAS);
        evento.setIdTransaccion(jdbcTemplate.queryForObject("SELECT txid_current()", Long.class));
        evento.setFechaEvento(LocalDateTime.now());
        repository.save(evento);
    }

    private String serializarMotivos(DecisionModeracionResena decision) {
        try {
            return objectMapper.writeValueAsString(decision.motivos());
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("No fue posible serializar las señales de moderación.", ex);
        }
    }
}
