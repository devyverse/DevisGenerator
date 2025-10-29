// Génération du devis HTML
document.getElementById("devisForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const entreprise = document.getElementById("entreprise").value;
  const client = document.getElementById("client").value;
  const description = document.getElementById("description").value;
  const montant = parseFloat(document.getElementById("montant").value);
  const tva = parseFloat(document.getElementById("tva").value);
  const montantTTC = montant + (montant * tva) / 100;

  const resultat = `
    <h2>Devis</h2>
    <p><strong>Entreprise :</strong> ${entreprise}</p>
    <p><strong>Client :</strong> ${client}</p>
    <p><strong>Description :</strong> ${description}</p>
    <p><strong>Montant HT :</strong> ${montant.toFixed(2)} €</p>
    <p><strong>TVA :</strong> ${tva}%</p>
    <p><strong>Total TTC :</strong> ${montantTTC.toFixed(2)} €</p>
  `;

  document.getElementById("resultat").innerHTML = resultat;
});

// Aperçu du logo
document.getElementById("logoInput").addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("logoPreview").src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// Aperçu de la signature
document.getElementById("signatureInput").addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("signaturePreview").src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// Export PDF stylisé
document.getElementById("exportPDF").addEventListener("click", function () {
  const entreprise = document.getElementById("entreprise").value;
  const client = document.getElementById("client").value;
  const description = document.getElementById("description").value;
  const montant = parseFloat(document.getElementById("montant").value);
  const tva = parseFloat(document.getElementById("tva").value);
  const montantTTC = montant + (montant * tva) / 100;

  const logoFile = document.getElementById("logoInput").files[0];
  const signatureFile = document.getElementById("signatureInput").files[0];

  if (!logoFile || !signatureFile) {
    alert("Veuillez sélectionner un logo et une signature avant d'exporter.");
    return;
  }

  const readerLogo = new FileReader();
  const readerSignature = new FileReader();

  readerLogo.onload = function (eLogo) {
    readerSignature.onload = function (eSignature) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      // En-tête
      doc.setFont("Helvetica");
      doc.setFontSize(18);
      doc.setTextColor(0, 123, 255);
      doc.text("DEVIS nº01234", 20, 20);

      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Émis par : ${entreprise}`, 20, 30);
      doc.text(`Client : ${client}`, 20, 40);

      // Logo
      doc.addImage(eLogo.target.result, "PNG", 150, 10, 40, 20);

      // Section descriptive
      doc.setFontSize(14);
      doc.setTextColor(0, 123, 255);
      doc.text("Détails du devis", 20, 55);

      doc.autoTable({
        startY: 60,
        head: [["Description", "Nb jours", "Tarif/jour"]],
        body: [
          [description || "Service personnalisé", "1", `${montant.toFixed(2)} €`]
        ],
        theme: "grid",
        styles: { fontSize: 11 },
        headStyles: { fillColor: [0, 123, 255] }
      });

      const finalY = doc.lastAutoTable.finalY;

      // Totaux
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`TVA (${tva}%) : ${(montant * tva / 100).toFixed(2)} €`, 150, finalY + 10);
      doc.setFontSize(14);
      doc.setTextColor(0, 123, 255);
      doc.text(`TOTAL TTC : ${montantTTC.toFixed(2)} €`, 150, finalY + 20);

      // Signature
      doc.addImage(eSignature.target.result, "PNG", 20, finalY + 40, 60, 30);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("Signature suivie de la mention \"bon pour accord\"", 20, finalY + 75);

      // Aperçu dans l'iframe
      const blobUrl = doc.output("bloburl");
      document.getElementById("pdfPreview").src = blobUrl;
    };

    readerSignature.readAsDataURL(signatureFile);
  };

  readerLogo.readAsDataURL(logoFile);
});
