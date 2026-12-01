/*
 * Make editable Word documents from the same information as the PDFs.
 * The Word library is loaded only when someone requests a download.
 * No resume or project information is sent to the library provider.
 */
(() => {
	const libraryUrl = "https://unpkg.com/docx@9.5.1/dist/index.iife.js";
	const libraryIntegrity = "sha384-HWC8sFPgg/WYrr43jIR6e0YIKgPkS3VLdteGgh9MFlUet3xdAVEM8YS69xP4Puse";
	let libraryPromise;

	// Share one library download between clicks, but allow another try after a failure.
	function loadLibrary() {
		if (window.docx) return Promise.resolve(window.docx);
		if (!libraryPromise) {
			libraryPromise = new Promise((resolve, reject) => {
				const script = document.createElement("script");
				script.src = libraryUrl;
				script.integrity = libraryIntegrity;
				script.crossOrigin = "anonymous";
				script.onload = () => {
					if (window.docx) resolve(window.docx);
					else reject(new Error("The Word document library did not start."));
				};
				script.onerror = () => reject(new Error("The Word document library could not be loaded. Check your internet connection and try again."));
				document.head.appendChild(script);
			}).catch((error) => {
				libraryPromise = null;
				throw error;
			});
		}
		return libraryPromise;
	}

	// Report a failed download instead of leaving a button that appears to work.
	async function download(button, name, createDocument) {
		const originalText = button.textContent;
		button.disabled = true;
		button.textContent = "Preparing Word...";
		try {
			const library = await loadLibrary();
			const blob = await createDocument(library);
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = name;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(url), 60000);
		} catch (error) {
			console.error("Word document could not be created:", error);
			window.alert(`The Word document could not be created. ${error.message}`);
		} finally {
			button.textContent = originalText;
			button.disabled = false;
		}
	}

	// Use real links so they remain clickable in the downloaded document.
	function link(docx, text, url, size, color = "39485B") {
		return new docx.ExternalHyperlink({
			link: url,
			children: [new docx.TextRun({ text, style: "Hyperlink", size, color })]
		});
	}

	// Word measures font sizes in half-points and page spacing in twentieths
	// of a point. Use regular paragraphs so the text remains easy to edit.
	async function resume(docx, content, roleLine) {
		const { Document, Paragraph, TextRun, AlignmentType, TabStopType, Packer } = docx;
		const paragraphs = [];
		const paragraph = (children, options = {}) => new Paragraph({
			children: typeof children === "string" ? [new TextRun({
				text: children, bold: !!options.bold, size: options.size || 20, color: options.color || "202A38"
			})] : children,
			alignment: options.center ? AlignmentType.CENTER : undefined,
			spacing: { before: options.before || 0, after: options.after || 0, line: 270 },
			indent: options.bullet ? { left: 200, hanging: 200 } : undefined,
			tabStops: options.sideLabel ? [{ type: TabStopType.RIGHT, position: 11120 }] :
				options.bullet ? [{ type: TabStopType.LEFT, position: 200 }] : undefined,
			keepNext: !!options.keepNext
		});
		const heading = (text) => paragraphs.push(paragraph(text.toUpperCase(), {
			bold: true, center: true, size: 23, before: 160, after: 85, keepNext: true
		}));
		const bullets = (items) => items.forEach((text) => paragraphs.push(paragraph([
			new TextRun({ children: ["-", new docx.Tab(), text], size: 20, color: "202A38" })
		], { bullet: true, after: 20 })));
		// A right-aligned tab places dates and project types opposite the title.
		const sideHeading = (title, label, before = 0) => paragraphs.push(paragraph([
			new TextRun({ text: title, bold: true, size: 21, color: "172131" }),
			...(label ? [new TextRun({ children: [new docx.Tab(), label], size: 18, color: "58677A" })] : [])
		], { before, after: 20, keepNext: true, sideLabel: true }));
		paragraphs.push(paragraph(content.name, { bold: true, center: true, size: 39, after: 45 }));
		// Leave out missing contact details without leaving extra separators behind.
		const contact = [];
		const addContact = (part) => {
			if (contact.length) contact.push(new TextRun({ text: " | ", size: 19, color: "39485B" }));
			contact.push(part);
		};
		if (content.location) addContact(new TextRun({ text: content.location, size: 19, color: "39485B" }));
		if (content.phone) addContact(link(docx, content.phone, `tel:${content.phone}`, 19));
		if (content.email) addContact(link(docx, content.email, `mailto:${content.email}`, 19));
		if (content.linkedIn) addContact(link(docx, "LinkedIn", content.linkedIn, 19));
		if (content.website) addContact(link(docx, content.website, `https://${content.website}`, 19));
		paragraphs.push(new Paragraph({ children: contact, alignment: AlignmentType.CENTER, spacing: { after: 180 },
			run: { size: 19, color: "39485B" } }));
		paragraphs.push(paragraph(roleLine, { bold: true, center: true, size: 22 }));
		heading("Professional Summary");
		paragraphs.push(paragraph(content.summary));
		heading("Engineering Experience");
		content.experience.forEach((job, index) => {
			sideHeading([job.title, job.company].filter(Boolean).join(" | "), job.date, index ? 100 : 0);
			if (job.location) paragraphs.push(paragraph(job.location, { size: 18, color: "58677A", after: 20 }));
			bullets(job.bullets);
		});
		heading("Technical Skills");
		[...content.skills, content.languages.length ? `Languages: ${content.languages.join(", ")}` : ""]
			.filter(Boolean).forEach((skill) => {
				const colon = skill.indexOf(":");
				paragraphs.push(paragraph(colon < 0 ? skill : [
					new TextRun({ text: skill.slice(0, colon + 1), bold: true, size: 20 }),
					new TextRun({ text: skill.slice(colon + 1), size: 20 })
				], { after: 20 }));
			});
		if (content.certifications.length) {
			heading("Certifications");
			bullets(content.certifications);
		}
		heading("Projects");
		content.projects.forEach((project, index) => {
			sideHeading(project.title, project.type, index ? 120 : 0);
			bullets(project.bullets);
		});
		if (content.education.length) {
			heading("Education");
			content.education.forEach((item) => {
				sideHeading([item.degree, item.organization].filter(Boolean).join(" | "), item.date);
				if (item.recognition) bullets([item.recognition]);
			});
		}
		// Center the completed resume on letter-size paper, as in the PDF.
		return Packer.toBlob(new Document({
			creator: content.name,
			title: `${content.name} | ${content.role}`,
			styles: { default: { document: { run: { font: "Arial", size: 20 } } } },
			sections: [{
				properties: { verticalAlign: docx.VerticalAlignSection.CENTER,
					page: { size: { width: 12240, height: 15840 }, margin: { top: 560, bottom: 560, left: 560, right: 560 } } },
				children: paragraphs
			}]
		}));
	}

	// Read image files from this site and keep their original proportions in Word.
	async function loadPortfolioImage(image, element) {
		const url = new URL(image.src, location.href);
		if (url.origin !== location.origin) throw new Error(`Portfolio image must be on this site: ${image.src}`);
		const response = await fetch(url.href);
		if (!response.ok) throw new Error(`Could not load portfolio image: ${image.src}`);
		const type = response.headers.get("content-type")?.split(";")[0].toLowerCase();
		const types = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/bmp": "bmp" };
		if (!types[type]) throw new Error(`Unsupported portfolio image type: ${image.src}`);
		return { data: new Uint8Array(await response.arrayBuffer()), type: types[type], width: element.naturalWidth, height: element.naturalHeight };
	}

	async function portfolio(docx, projects, contents, elements, gallerySizes, contact) {
		const { Document, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, Packer, AlignmentType, WidthType, BorderStyle, TabStopType } = docx;
		// Get all pictures before building the document so a missing file is reported.
		const images = await Promise.all(contents.map((content, index) =>
			Promise.all(content.images.map((image, imageIndex) => loadPortfolioImage(image, elements[index][imageIndex])))));
		const children = [];
		const text = (value, options = {}) => new Paragraph({
			children: [new TextRun({ text: value, bold: !!options.bold, size: options.size || 24, color: options.color || "111111" })],
			spacing: { before: options.before || 0, after: options.after || 0 }
		});
		const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
		const borders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder, insideHorizontal: noBorder, insideVertical: noBorder };
		projects.forEach((project, index) => {
			const content = contents[index];
			// Start each project on a new page and repeat the contact details.
			if (index) children.push(new Paragraph({ pageBreakBefore: true, spacing: { line: 1, after: 0 }, children: [] }));
			const contactLines = [
				[contact.email, `mailto:${contact.email}`],
				[contact.phone, `tel:${contact.phone}`],
				["linkedin.com/in/tayarpowell2828", "https://www.linkedin.com/in/tayarpowell2828/"],
				["tayapowell.fyi", "https://tayapowell.fyi/"]
			].map(([label, url]) => new Paragraph({ children: [link(docx, label, url, 20, "111111")],
				spacing: { after: 30 }, run: { size: 20 } }));
			children.push(new Table({
				width: { size: 100, type: WidthType.PERCENTAGE },
				borders: { ...borders, bottom: { style: BorderStyle.SINGLE, size: 6, color: "111111" } },
				margins: { top: 0, bottom: 100, left: 0, right: 0 },
				rows: [new TableRow({ children: [
					new TableCell({ width: { size: 55, type: WidthType.PERCENTAGE }, verticalAlign: docx.VerticalAlignTable.CENTER,
						children: [text("Taya Powell", { bold: true, size: 50 })] }),
					new TableCell({ width: { size: 45, type: WidthType.PERCENTAGE }, children: contactLines })
				] })]
			}));
			children.push(text(content.title, { size: 40, before: 200, after: 35 }));
			children.push(text([project.type, project.date].filter(Boolean).join(" | ").replace(/\s*·\s*/g, " | "), { size: 20, color: "444444", after: 240 }));
			children.push(text(`Project objective: ${content.summary}`, { after: 100 }));
			const approach = content.highlights.slice(0, -1).join(" ");
			if (approach) children.push(text(`Approach: ${approach}`, { after: 80 }));
			const columns = Math.min(3, images[index].length);
			const rows = [];
			// Match the PDF's picture area. Word needs a little extra room for
			// its own line spacing, so pictures are slightly smaller.
			for (let start = 0; start < images[index].length; start += columns) {
				const imageCells = [];
				const captionCells = [];
				images[index].slice(start, start + columns).forEach((image, offset) => {
					// The PDF uses points; Word's image sizes are in pixels.
					const maxWidth = gallerySizes[index].width * 4 / 3;
					const maxHeight = gallerySizes[index].imageHeight * 4 / 3 * 0.88;
					const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
					const imageRun = new ImageRun({
						type: image.type,
						data: image.data,
						transformation: { width: Math.max(1, Math.round(image.width * scale)), height: Math.max(1, Math.round(image.height * scale)) },
						altText: {
							name: `Project ${index + 1} image ${start + offset + 1}`,
							title: content.images[start + offset].caption,
							description: content.images[start + offset].caption
						}
					});
					imageCells.push(new TableCell({ verticalAlign: docx.VerticalAlignTable.CENTER, children: [
						new Paragraph({ children: [imageRun], alignment: AlignmentType.CENTER })
					] }));
					captionCells.push(new TableCell({ children: [
						text(content.images[start + offset].caption, { size: 18 })
					] }));
				});
				while (imageCells.length < columns) {
					imageCells.push(new TableCell({ children: [new Paragraph("")] }));
					captionCells.push(new TableCell({ children: [new Paragraph("")] }));
				}
				rows.push(new TableRow({ children: imageCells, cantSplit: true,
					height: { value: Math.round(gallerySizes[index].imageHeight * 19), rule: docx.HeightRule.ATLEAST } }));
				rows.push(new TableRow({ children: captionCells, cantSplit: true }));
			}
			// Separate picture and caption rows keep each caption under its picture.
			children.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE }, borders,
				margins: { top: 50, bottom: 50, left: 60, right: 60 } }));
			children.push(text(content.closing, { before: 80, after: 80 }));
			children.push(new Paragraph({ children: [
				link(docx, "View the full project portfolio", `https://tayapowell.fyi/projects.html#${encodeURIComponent(project.id)}`, 18, "444444"),
				new TextRun({ children: [new docx.Tab(), `${index + 1} / ${projects.length}`], size: 18, color: "444444" })
			], tabStops: [{ type: TabStopType.RIGHT, position: 10640 }], run: { size: 18 } }));
		});
		return Packer.toBlob(new Document({
			creator: "Taya Powell",
			title: "Project Portfolio",
			styles: { default: { document: { run: { font: "Times New Roman", size: 24 } } } },
			sections: [{
				properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 400, bottom: 400, left: 800, right: 800 } } },
				children
			}]
		}));
	}

	window.wordDocuments = { download, resume, portfolio };
})();
