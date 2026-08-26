import Head from "next/head";
import "../styles/globals.css";
import Layout from "./layout";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>QRISin — Generator QRIS Dinamis & API Generator Indonesia</title>
        <meta
          name="description"
          content="Tools generator QRIS Dinamis dengan nominal dan API QRIS gratis cepat, valid standar BI/ASPI, mendukung BCA, Mandiri, BRI, BNI, Dana, Gopay, OVO, ShopeePay."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </>
  );
}
