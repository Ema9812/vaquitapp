import styles from "../success/page.module.scss";
import Link from "next/link";

// Mercado Pago redirige acá cuando el pago quedó en proceso
// (por ejemplo, pago en efectivo que todavía no se acreditó)
export default function Pending() {
  return (
    <div className={styles.root}>
      <div className={styles.content}>
        <h1 className={styles.title}>Tu pago está en proceso</h1>
        <p>
          Apenas Mercado Pago lo confirme, vas a ver tu donación en la{" "}
          <Link href="/" className={styles.link}>página principal</Link>. ¡Gracias!
        </p>
      </div>
    </div>
  );
}