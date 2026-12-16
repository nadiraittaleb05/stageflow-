export default function UicLogo({ className = "" }) {
  return (
    <span className={`uic-logo ${className}`}>
      <img src={`${import.meta.env.BASE_URL}uic.png`} alt="" width="1200" height="628" />
    </span>
  );
}
