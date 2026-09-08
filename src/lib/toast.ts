import toast from "react-hot-toast";

const BASE_STYLE = {
  borderRadius: "10px",
  padding: "10px 14px",
  fontSize: "13.5px",
  fontWeight: 500,
  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
};

export function toastSuccess(message: string) {
  toast.success(message, {
    style: { ...BASE_STYLE, background: "#1F5137", color: "#F5F1E4" },
    iconTheme: { primary: "#F5F1E4", secondary: "#1F5137" },
  });
}

export function toastError(message: string) {
  toast.error(message, {
    style: { ...BASE_STYLE, background: "#8A2E22", color: "#FBEDE9" },
    iconTheme: { primary: "#FBEDE9", secondary: "#8A2E22" },
  });
}

export function toastWarning(message: string) {
  toast(message, {
    icon: "⚠️",
    style: { ...BASE_STYLE, background: "#8A5A1F", color: "#FBF1E1" },
  });
}
