const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxZFnC6Ql0hI7JpN8U1pBVgisE9H1zcx2kbzfqp0QngIWMk7wrJAcgMRWwV-zrX5_OG/exec";

export const submitClaimData = async (data, action = "insert", id = null) => {
  const payload = JSON.stringify({ ...data, action, id });

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      redirect: "follow",
      body: payload,
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const result = await response.json();
    if (result && result.status === "error") {
      throw new Error(result.message || "Server Apps Script menolak data");
    }

    return result;
  } catch (error) {
    // Fallback khusus iOS Safari jika redirect 302 Google Apps Script terblokir CORS
    if (error instanceof TypeError) {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: payload,
      });
      return { status: "success", message: "Terkirim via fallback mode" };
    }
    throw new Error(error.message || "Koneksi ke server database gagal");
  }
};

export const getClaimHistory = async () => {
  try {
    const noCacheUrl = `${SCRIPT_URL}?t=${new Date().getTime()}`;
    const response = await fetch(noCacheUrl, { method: "GET", redirect: "follow" });
    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error("Gagal mengambil riwayat: ", error);
    return [];
  }
};
