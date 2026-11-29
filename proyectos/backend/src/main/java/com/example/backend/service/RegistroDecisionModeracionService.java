package com.example.backend.service;

import com.example.backend.entity.Resena;
import com.example.backend.entity.ResenaDecisionAutomaticaAuditoria;
import com.example.backend.repository.ResenaDecisionAutomaticaAuditoriaRepository;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.time.LocalDateTime;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Persiste la decisión automática en la misma transacción que la reseña. */
@Service
public class RegistroDecisionModeracionService {

    public static final String VERSION_REGLAS = "resena-hybrid-v1";

    private final ResenaDecisionAutomaticaAuditoriaRepository repository;
    private final JdbcTemplate jdbcTemplate;

    public RegistroDecisionModeracionService(
            ResenaDecisionAutomaticaAuditoriaRepository repository,
            JdbcTemplate jdbcTemplate) {
        this.repository = repository;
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
        evento.setIdTransaccion(obtenerIdTransaccion());
        evento.setFechaEvento(LocalDateTime.now());
        repository.save(evento);
    }

    /**
     * PostgreSQL proporciona el identificador real de la transacción.
     * Los perfiles de integración H2 no implementan txid_current(); allí se
     * usa 0 como valor técnico de compatibilidad, sin simular un txid real.
     */
    private Long obtenerIdTransaccion() {
        return jdbcTemplate.execute((ConnectionCallback<Long>) connection -> {
            String motor = connection.getMetaData().getDatabaseProductName();
            if (!"PostgreSQL".equalsIgnoreCase(motor)) {
                return 0L;
            }

            try (PreparedStatement statement = connection.prepareStatement("SELECT txid_current()");
                    ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    throw new IllegalStateException("PostgreSQL no devolvió el identificador de transacción.");
                }
                return result.getLong(1);
            }
        });
    }

    private String serializarMotivos(DecisionModeracionResena decision) {
        return decision.motivos().stream()
                .map(motivo -> "\"" + motivo.replace("\\", "\\\\").replace("\"", "\\\"") + "\"")
                .collect(Collectors.joining(",", "[", "]"));
    }
}
