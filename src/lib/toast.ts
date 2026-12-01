import toast from "react-hot-toast";

// Toasts plats et carrés (style maquette) : fond plein selon la gravité, texte blanc, aucune ombre.
const BASE_STYLE = {
  borderRadius: "0",
  padding: "12px 16px",
  fontSize: "13px",
  fontWeight: 500,
  boxShadow: "none",
  color: "#FFFFFF",
};

export function toastSuccess(message: string) {
  toast.success(message, {
    style: { ...BASE_STYLE, background: "#1F6F4F" },
    iconTheme: { primary: "#FFFFFF", secondary: "#1F6F4F" },
  });
}

export function toastError(message: string) {
  toast.error(message, {
    style: { ...BASE_STYLE, background: "#A12A36" },
    iconTheme: { primary: "#FFFFFF", secondary: "#A12A36" },
  });
}

export function toastWarning(message: string) {
  toast(message, {
    icon: "⚠️",
    style: { ...BASE_STYLE, background: "#8A5A0B" },
  });
}
