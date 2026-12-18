export default function Header() {
  return (
    <header className="navcard">
      <img src={process.env.PUBLIC_URL + '/assets/logo.png'} alt="MoSPI" className="mospi-logo"/>
      <img src={process.env.PUBLIC_URL + '/assets/namaste-bg.png'} alt="Namaste" />
    </header>
  );
}
