package com.example.backend.support;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import com.example.backend.entity.Usuario;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/**
 * Helpers centralizados para construir JWT de prueba con el claim confiable
 * {@code email_verified=true} emitido por el hook de Supabase Auth.
 */
public final class TestJwtHelper {

    private static final String DEFAULT_AUDIENCE = "authenticated";

    private TestJwtHelper() {
    }

    /**
     * Genera un {@link RequestPostProcessor} de MockMvc para un usuario con correo verificado.
     */
    public static RequestPostProcessor jwtUsuario(Usuario usuario) {
        Objects.requireNonNull(usuario, "usuario es obligatorio");
        return jwtVerificado(usuario.getSupabaseUid(), usuario.getCorreo());
    }

    /**
     * Genera un {@link RequestPostProcessor} de MockMvc para un {@code sub} y correo verificados.
     */
    public static RequestPostProcessor jwtVerificado(String sub, String email) {
        return jwt().jwt(builder -> {
            if (sub != null) {
                builder.subject(sub);
            }
            if (email != null) {
                builder.claim("email", email);
            }
            builder.claim("email_verified", true);
        });
    }

    /**
     * Construye una instancia de {@link Jwt} con {@code email_verified=true} para pruebas de servicios.
     */
    public static Jwt springJwt(Usuario usuario) {
        Objects.requireNonNull(usuario, "usuario es obligatorio");
        String tokenValue = "mock-jwt-" + (usuario.getIdUsuario() != null ? usuario.getIdUsuario() : "usuario");
        return springJwt(tokenValue, usuario.getSupabaseUid(), usuario.getCorreo());
    }

    /**
     * Construye una instancia de {@link Jwt} con {@code email_verified=true} para {@code sub} y correo dados.
     */
    public static Jwt springJwt(String sub, String email) {
        return springJwt("mock-jwt-" + (sub != null ? sub : "anon"), sub, email);
    }

    private static Jwt springJwt(String tokenValue, String sub, String email) {
        Instant now = Instant.now();
        Jwt.Builder builder = Jwt.withTokenValue(tokenValue)
                .header("alg", "none")
                .issuedAt(now.minusSeconds(300))
                .expiresAt(now.plusSeconds(3600))
                .claim("aud", List.of(DEFAULT_AUDIENCE))
                .claim("email_verified", true);
        if (sub != null) {
            builder.subject(sub);
        }
        if (email != null) {
            builder.claim("email", email);
        }
        return builder.build();
    }
}
