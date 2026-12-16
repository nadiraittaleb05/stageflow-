import { useEffect, useRef, useState } from "react";
import { getProfileImage, uploadProfileImage } from "../services/auth.js";
import { LogOut } from "./icons.jsx";

export default function DashboardSidebar({ title, subtitle, items, active, onSelect, onLogout, companyLogo = false }) {
  const fileInput = useRef(null);
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getProfileImage()
      .then((file) => { if (active) setImage(file); })
      .catch(() => { if (active) setError("Impossible de charger l’image du profil."); })
      .finally(() => { if (active) setBusy(false); });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!image) return;

    const url = URL.createObjectURL(image);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function changeImage(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("L’image doit faire au maximum 2 Mo.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await uploadProfileImage(file);
      setImage(file);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  }

  const addLabel = companyLogo ? "Ajouter un logo" : "Ajouter une photo de profil";
  const editLabel = companyLogo ? "Modifier le logo" : "Modifier la photo de profil";
  const action = image ? editLabel : addLabel;

  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-sidebar-profile">
        <div className="dashboard-avatar-control">
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={changeImage} />
          <button type="button" className="dashboard-avatar-button" aria-label={action} aria-busy={busy} disabled={busy} onClick={() => fileInput.current.click()}>
            <span className="dashboard-avatar" aria-hidden="true">
              {imageUrl ? <img className={companyLogo ? "dashboard-avatar-logo" : undefined} src={imageUrl} alt="" /> : "+"}
            </span>
            <span>{action}</span>
          </button>
          {error && <p className="dashboard-avatar-error" role="alert">{error}</p>}
        </div>
        <div className="dashboard-profile-details">
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </div>
      </div>
      <div className="dashboard-menu-title">Menu</div>
      <nav aria-label={`Navigation ${subtitle || "espace"}`}>
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={active === id ? "dashboard-side-link active" : "dashboard-side-link"} aria-current={active === id ? "page" : undefined} onClick={() => onSelect(id)}>
            <Icon size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <button type="button" className="dashboard-side-logout" onClick={onLogout}><LogOut size={17} /> Déconnexion</button>
    </aside>
  );
}
