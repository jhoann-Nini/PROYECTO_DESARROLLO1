package com.example.backend.service;

import com.example.backend.dto.EtiquetaResenaResponse;
import com.example.backend.dto.ResenaRequest;
import com.example.backend.entity.AspectoExperiencia;
import com.example.backend.entity.EtiquetaExperiencia;
import com.example.backend.entity.Producto;
import com.example.backend.entity.Resena;
import com.example.backend.entity.ResenaEtiqueta;
import com.example.backend.repository.EtiquetaExperienciaRepository;
import com.example.backend.repository.ResenaEtiquetaRepository;
import com.example.backend.repository.ResenaRepository;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Etiquetas de experiencia dentro de una reseña (fase 3 del comparador).
 *
 * <p>Solo se marcan dentro de una reseña: no hay un endpoint para votar una
 * etiqueta suelta. Se guardan en la transacción de la reseña, así heredan su
 * moderación, el límite por hora y la regla de una reseña por usuario y
 * producto. Las reglas se repiten en el trigger {@code trg_validar_insert_resena_etiqueta}
 * de la migración 039, que es la segunda barrera (H2 no lo ejecuta).
 */
@Service
public class ResenaEtiquetasService {

  static final String MENSAJE_NO_VALIDA = "Etiqueta de experiencia no válida para este producto: ";
  static final String MENSAJE_DESACTIVADA = "Esa etiqueta de experiencia ya no está disponible: ";
  static final String MENSAJE_MISMO_ASPECTO = "Una reseña no puede tener dos etiquetas del mismo aspecto: ";
  static final String MENSAJE_MAXIMO = "Una reseña admite como máximo 5 etiquetas.";

  private final ResenaEtiquetaRepository resenaEtiquetaRepository;
  private final EtiquetaExperienciaRepository etiquetaRepository;
  private final ResenaRepository resenaRepository;

  public ResenaEtiquetasService(
      ResenaEtiquetaRepository resenaEtiquetaRepository,
      EtiquetaExperienciaRepository etiquetaRepository,
      ResenaRepository resenaRepository) {
    this.resenaEtiquetaRepository = resenaEtiquetaRepository;
    this.etiquetaRepository = etiquetaRepository;
    this.resenaRepository = resenaRepository;
  }

  /**
   * Conjunto de etiquetas validado para una reseña. {@code null} en
   * {@link #preparar} significa «no cambiar las etiquetas».
   */
  public record EtiquetasValidadas(List<EtiquetaExperiencia> etiquetas) {}

  /**
   * Valida las claves pedidas antes de tocar la reseña, para que un 400 no
   * deje nada a medias ni gaste la moderación. Con {@code null} devuelve
   * {@code null}: los clientes que no conocen las etiquetas no las cambian.
   *
   * <p>Una etiqueta que la reseña ya tenía se acepta aunque se haya
   * desactivado después; una desactivada no se puede añadir.
   *
   * @param idResenaExistente la reseña que se edita, o {@code null} si es nueva
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public EtiquetasValidadas preparar(Producto producto, Long idResenaExistente, List<String> claves) {
    if (claves == null) {
      return null;
    }
    // Duplicados en la petición: se cuentan una vez.
    Set<String> pedidas = claves.stream()
      .map(String::trim)
      .collect(Collectors.toCollection(LinkedHashSet::new));
    if (pedidas.size() > ResenaRequest.MAX_ETIQUETAS) {
      throw badRequest(MENSAJE_MAXIMO);
    }
    if (pedidas.isEmpty()) {
      return new EtiquetasValidadas(List.of());
    }

    Set<Long> idsActuales = idResenaExistente == null ? Set.of() : idsActuales(idResenaExistente);
    Map<String, EtiquetaExperiencia> porClave = etiquetaRepository
      .findByCategoriaIdCategoriaAndClaveIn(producto.getCategoria().getIdCategoria(), pedidas).stream()
      .collect(Collectors.toMap(EtiquetaExperiencia::getClave, Function.identity()));

    List<EtiquetaExperiencia> finales = new ArrayList<>();
    Set<AspectoExperiencia> aspectos = new HashSet<>();
    for (String clave : pedidas) {
      EtiquetaExperiencia etiqueta = porClave.get(clave);
      if (etiqueta == null) {
        throw badRequest(MENSAJE_NO_VALIDA + clave);
      }
      if (!idsActuales.contains(etiqueta.getIdEtiqueta()) && !Boolean.TRUE.equals(etiqueta.getActiva())) {
        throw badRequest(MENSAJE_DESACTIVADA + clave);
      }
      if (!aspectos.add(etiqueta.getAspecto())) {
        throw badRequest(MENSAJE_MISMO_ASPECTO + etiqueta.getAspecto().etiqueta());
      }
      finales.add(etiqueta);
    }
    return new EtiquetasValidadas(List.copyOf(finales));
  }

  /**
   * Deja en la reseña ya guardada exactamente las etiquetas validadas: borra
   * las que sobran e inserta las nuevas. Con {@code null} no hace nada. Corre
   * en la transacción de la reseña.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public void aplicar(Resena resena, EtiquetasValidadas validadas) {
    if (validadas == null) {
      return;
    }
    // Dos ediciones simultáneas de la misma reseña no deben chocar en la clave primaria.
    resenaRepository.findByIdForUpdate(resena.getIdResena());

    List<ResenaEtiqueta> actuales = resenaEtiquetaRepository.findConEtiquetaByResenas(List.of(resena.getIdResena()));
    Set<Long> idsActuales = actuales.stream()
      .map(re -> re.getEtiqueta().getIdEtiqueta())
      .collect(Collectors.toSet());
    Set<Long> idsFinales = validadas.etiquetas().stream()
      .map(EtiquetaExperiencia::getIdEtiqueta)
      .collect(Collectors.toSet());

    List<ResenaEtiqueta> sobran = actuales.stream()
      .filter(re -> !idsFinales.contains(re.getEtiqueta().getIdEtiqueta()))
      .toList();
    if (!sobran.isEmpty()) {
      // Primero se borran: el trigger cuenta el máximo y los aspectos con lo que ya hay.
      resenaEtiquetaRepository.deleteAll(sobran);
      resenaEtiquetaRepository.flush();
    }
    List<ResenaEtiqueta> nuevas = validadas.etiquetas().stream()
      .filter(e -> !idsActuales.contains(e.getIdEtiqueta()))
      .map(e -> new ResenaEtiqueta(resena, e))
      .toList();
    if (!nuevas.isEmpty()) {
      resenaEtiquetaRepository.saveAll(nuevas);
      resenaEtiquetaRepository.flush();
    }
  }

  private Set<Long> idsActuales(Long idResena) {
    return resenaEtiquetaRepository.findConEtiquetaByResenas(List.of(idResena)).stream()
      .map(re -> re.getEtiqueta().getIdEtiqueta())
      .collect(Collectors.toSet());
  }

  /** Etiquetas de una reseña, para la respuesta. */
  @Transactional(readOnly = true)
  public List<EtiquetaResenaResponse> deResena(Long idResena) {
    return deResenas(List.of(idResena)).getOrDefault(idResena, List.of());
  }

  /** Etiquetas de varias reseñas con una sola consulta (listas de reseñas). */
  @Transactional(readOnly = true)
  public Map<Long, List<EtiquetaResenaResponse>> deResenas(Collection<Long> idsResena) {
    if (idsResena == null || idsResena.isEmpty()) {
      return Map.of();
    }
    Map<Long, List<EtiquetaResenaResponse>> resultado = new LinkedHashMap<>();
    for (ResenaEtiqueta re : resenaEtiquetaRepository.findConEtiquetaByResenas(idsResena)) {
      EtiquetaExperiencia e = re.getEtiqueta();
      resultado.computeIfAbsent(re.getResena().getIdResena(), id -> new ArrayList<>())
        .add(new EtiquetaResenaResponse(
          e.getClave(), e.getNombre(), e.getAspecto().name(), e.getAspecto().etiqueta(), e.getPolaridad().name()));
    }
    return resultado;
  }

  private static ResponseStatusException badRequest(String mensaje) {
    return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensaje);
  }
}
