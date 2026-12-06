import styles from "../success/page.module.scss";
import Link from "next/link";

// Mercado Pago redirige acá cuando el pago fue rechazado o el usuario lo canceló
export default function Failure() {
  return (
    <div className={styles.root}>
      <div className={styles.content}>
        <h1 className={styles.title}>Ups, el pago no se pudo completar</h1>
        <p>
          No se realizó ningún cobro. Podés{" "}
          <Link href="/donate" className={styles.link}>intentarlo de nuevo</Link>{" "}
          o volver a la <Link href="/" className={styles.link}>página principal</Link>.
        </p>
      </div>
    </div>
  );
}