import "./globals.css";

export const metadata = {
  title: "Ajetech Kidz Coding Club Portal",
  description: "Ajetech Kidz Coding Club Portal — Tech skills for young minds",
};

const themeScript = `try{var t=localStorage.getItem('kc-theme');if(t==='light')document.documentElement.classList.add('light')}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
