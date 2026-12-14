package com.example.backend.service;

import com.example.backend.dto.CrearEtiquetaExperienciaRequest;
import com.example.backend.dto.EtiquetaExperienciaPublicaResponse;
import com.example.backend.dto.EtiquetaExperienciaResponse;
import com.example.backend.entity.Categoria;
import com.example.backend.entity.EtiquetaExperiencia;
import com.example.backend.entity.Usuario;
import com.example.backend.exception.ConflictException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.repository.CategoriaRepository;
import com.example.backend.repository.EtiquetaExperienciaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Etiquetas de experiencia (fase 2 del comparador, migración 039). La
 * administración es solo para administradores; los triggers de PostgreSQL
 * repiten las reglas. Las etiquetas no se renombran ni se borran: se
 * desactivan, para no cambiar el significado de las reseñas que ya las usan.
 */
@Service
public class EtiquetaExperienciaService {

  public static final String MENSAJE_DUPLICADO =
    "Ya hay una etiqueta activa con ese aspecto y polaridad en la categoría. Desactívala antes de crear otra.";

  private final EtiquetaExperienciaRepository repository;
  private final CategoriaRepository categoriaRepository;
  private final UsuarioService usuarioService;

  public EtiquetaExperienciaService(
      EtiquetaExperienciaRepository repository,
      CategoriaRepository categoriaRepository,
      UsuarioService usuarioService) {
    this.repository = repository;
    this.categoriaRepository = categoriaRepository;
    this.usuarioService = usuarioService;
  }

  /** {@code estado}: ACTIVAS (por defecto), INACTIVAS o TODAS. */
  @Transactional(readOnly = true)
  public List<EtiquetaExperienciaResponse> listar(Long idCategoria, String estado, Jwt jwt) {
    administradorActivo(jwt);
    String filtro = estado == null ? "ACTIVAS" : estado.trim().toUpperCase();
    Boolean activa = switch (filtro) {
      case "ACTIVAS" -> Boolean.TRUE;
      case "INACTIVAS" -> Boolean.FALSE;
      case "TODAS" -> null;
      default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        "El estado debe ser ACTIVAS, INACTIVAS o TODAS.");
    };
    return repository.buscar(idCategoria, activa).stream().map(EtiquetaExperienciaService::toResponse).toList();
  }

  /** Etiquetas activas de una categoría, para el formulario de reseñas (público). */
  @Transactional(readOnly = true)
  public List<EtiquetaExperienciaPublicaResponse> listarActivasDeCategoria(Long idCategoria) {
    if (!categoriaRepository.existsById(idCategoria)) {
      throw new ResourceNotFoundException("Categoría no encontrada con id " + idCategoria);
    }
    return repository.findByCategoriaIdCategoriaAndActivaTrueOrderByOrdenAscIdEtiquetaAsc(idCategoria).stream()
      .map(e -> new EtiquetaExperienciaPublicaResponse(
        e.getIdEtiqueta(), e.getClave(), e.getNombre(), e.getAspecto().name(), e.getAspecto().etiqueta(),
        e.getPolaridad().name(), e.getOrden()))
      .toList();
  }

  @Transactional
  public EtiquetaExperienciaResponse crear(CrearEtiquetaExperienciaRequest request, Jwt jwt) {
    Usuario administrador = administradorActivo(jwt);
    String nombre = request.nombre() == null ? "" : request.nombre().trim();
    if (nombre.length() < 2 || nombre.length() > 60) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La etiqueta debe tener entre 2 y 60 caracteres.");
    }
    Categoria categoria = categoriaRepository.findById(request.idCategoria())
      .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada con id " + request.idCategoria()));
    if (!Boolean.TRUE.equals(categoria.getEstado())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría está inactiva.");
    }
    if (repository.existsByCategoriaIdCategoriaAndAspectoAndPolaridadAndActivaTrue(
        categoria.getIdCategoria(), request.aspecto(), request.polaridad())) {
      throw new ConflictException(MENSAJE_DUPLICADO);
    }

    List<EtiquetaExperiencia> deLaCategoria = repository.findByCategoriaIdCategoria(categoria.getIdCategoria());
    EtiquetaExperiencia nueva = new EtiquetaExperiencia();
    nueva.setCategoria(categoria);
    nueva.setClave(claveLibre(request, deLaCategoria));
    nueva.setNombre(nombre);
    nueva.setAspecto(request.aspecto());
    nueva.setPolaridad(request.polaridad());
    nueva.setOrden(orden(request, deLaCategoria));
    nueva.setCreadaPor(administrador);
    try {
      nueva = repository.saveAndFlush(nueva);
    } catch (DataIntegrityViolationException e) {
      // Dos altas simultáneas (uk_etiqueta_experiencia_aspecto_activa o la clave).
      throw new ConflictException(MENSAJE_DUPLICADO);
    }
    return toResponse(nueva);
  }

  @Transactional
  public EtiquetaExperienciaResponse desactivar(Long idEtiqueta, Jwt jwt) {
    Usuario administrador = administradorActivo(jwt);
    EtiquetaExperiencia etiqueta = repository.findByIdForUpdate(idEtiqueta)
      .orElseThrow(() -> new ResourceNotFoundException("Etiqueta no encontrada con id " + idEtiqueta));
    return desactivar(etiqueta, administrador);
  }

  /**
   * Cambia una configuración creando una nueva versión. La fila anterior solo
   * se desactiva, para que las reseñas históricas conserven el texto que eligió
   * su autor.
   */
  @Transactional
  public EtiquetaExperienciaResponse actualizar(Long idEtiqueta, CrearEtiquetaExperienciaRequest request, Jwt jwt) {
    Usuario administrador = administradorActivo(jwt);
    EtiquetaExperiencia etiqueta = repository.findByIdForUpdate(idEtiqueta)
      .orElseThrow(() -> new ResourceNotFoundException("Etiqueta no encontrada con id " + idEtiqueta));
    if (!Boolean.TRUE.equals(etiqueta.getActiva())) {
      throw new ConflictException("Esa etiqueta ya está desactivada.");
    }

    // crear valida los nuevos valores y la unicidad después de desactivar la
    // versión anterior. Si algo falla, la transacción restaura ambas filas.
    desactivar(etiqueta, administrador);
    return crear(request, jwt);
  }

  private EtiquetaExperienciaResponse desactivar(EtiquetaExperiencia etiqueta, Usuario administrador) {
    if (!Boolean.TRUE.equals(etiqueta.getActiva())) {
      throw new ConflictException("Esa etiqueta ya está desactivada.");
    }
    etiqueta.setActiva(false);
    etiqueta.setDesactivadaPor(administrador);
    etiqueta.setFechaDesactivacion(LocalDateTime.now());
    return toResponse(repository.saveAndFlush(etiqueta));
  }

  /** «aspecto-polaridad»; si ya se usó (una etiqueta desactivada), «-2», «-3»… */
  private static String claveLibre(CrearEtiquetaExperienciaRequest request, List<EtiquetaExperiencia> existentes) {
    Set<String> usadas = existentes.stream().map(EtiquetaExperiencia::getClave).collect(Collectors.toSet());
    String base = request.aspecto().slug() + "-" + request.polaridad().slug();
    String clave = base;
    for (int sufijo = 2; usadas.contains(clave); sufijo++) {
      clave = base + "-" + sufijo;
    }
    return clave;
  }

  /** Conserva la posición de una etiqueta anterior del mismo aspecto y polaridad; si no hay, va al final. */
  private static short orden(CrearEtiquetaExperienciaRequest request, List<EtiquetaExperiencia> existentes) {
    return existentes.stream()
      .filter(e -> e.getAspecto() == request.aspecto() && e.getPolaridad() == request.polaridad())
      .map(EtiquetaExperiencia::getOrden)
      .findFirst()
      .orElseGet(() -> (short) (existentes.stream().mapToInt(EtiquetaExperiencia::getOrden).max().orElse(-1) + 1));
  }

  private Usuario administradorActivo(Jwt jwt) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    boolean administrador = Boolean.TRUE.equals(usuario.getEstado()) && usuario.getRoles() != null
      && usuario.getRoles().stream()
        .filter(asignacion -> Boolean.TRUE.equals(asignacion.getEstado()))
        .map(asignacion -> asignacion.getRol())
        .anyMatch(rol -> rol != null && "Administrador".equalsIgnoreCase(rol.getNombre()));
    if (!administrador) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Se requiere un rol activo de Administrador.");
    }
    return usuario;
  }

  private static EtiquetaExperienciaResponse toResponse(EtiquetaExperiencia e) {
    return new EtiquetaExperienciaResponse(
      e.getIdEtiqueta(),
      e.getCategoria().getIdCategoria(),
      e.getCategoria().getNombre(),
      e.getClave(),
      e.getNombre(),
      e.getAspecto().name(),
      e.getAspecto().etiqueta(),
      e.getPolaridad().name(),
      e.getOrden(),
      Boolean.TRUE.equals(e.getActiva()),
      e.getCreadaPor() != null ? e.getCreadaPor().getNombre() : null,
      e.getFechaCreacion(),
      e.getDesactivadaPor() != null ? e.getDesactivadaPor().getNombre() : null,
      e.getFechaDesactivacion());
  }
}

