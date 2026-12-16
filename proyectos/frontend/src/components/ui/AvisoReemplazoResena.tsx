import Button from "./Button";

interface AvisoReemplazoResenaProps {
  enviando: boolean;
  onReemplazar: () => void;
  onCancelar: () => void;
}

/**
 * Cada persona tiene una sola opinión por producto. Antes de que la nueva
 * reemplace a la anterior, se avisa y se pide confirmación.
 */
export default function AvisoReemplazoResena({ enviando, onReemplazar, onCancelar }: AvisoReemplazoResenaProps) {
  return (
    <div role="alert" className="mt-3 rounded-card border border-line bg-surface-2 p-4 text-sm text-ink">
      <p className="font-medium">Ya tienes una opinión sobre este producto.</p>
      <p className="mt-1 text-subtle">
        Solo puedes tener una por producto. Si continúas, la nueva reemplazará el texto y la calificación de la anterior.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={onReemplazar} disabled={enviando}>
          {enviando ? "Reemplazando…" : "Reemplazar mi opinión"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancelar} disabled={enviando}>
          Conservar la anterior
        </Button>
      </div>
    </div>
  );
}
