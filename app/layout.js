import "./globals.css";

export const metadata = {
  title: "Transcritor de Áudio",
  description: "Transcreva e traduza áudios com IA",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className="dark">
      <body>{children}</body>
    </html>
  );
}
