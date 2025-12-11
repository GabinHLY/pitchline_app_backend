import { Router } from "express";

const router = Router();

const buildPrompt = (payload: any) => {
	const { score, possessionUs, shooting, passes, dribbles, defense, transitions, discipline, topPlayers } = payload ?? {};
	const lines: string[] = [];
	lines.push("Tu es un analyste tactique de football. Rends un rapport concis en français, en 3 parties: 1) résumé du match, 2) points forts/faibles, 3) pistes tactiques concrètes (pressing, structure, sorties de balle, zones à attaquer). Reste simple et actionnable.");
	lines.push(`Score observe: ${score?.us ?? 0}-${score?.opp ?? 0}. Possession approx: ${possessionsafe(possessionUs)}% pour nous.`);
	lines.push(`Tirs: nous ${shooting?.us ?? 0} (occasions franches ${shooting?.bigChancesUs ?? 0}), adversaire ${shooting?.opp ?? 0} (occasions franches ${shooting?.bigChancesOpp ?? 0}).`);
	lines.push(`Passes: vers l'avant ${passes?.forward ?? 0}, en retrait ${passes?.backward ?? 0}. Dribbles: reussis ${dribbles?.success ?? 0}, rates ${dribbles?.failed ?? 0}.`);
	lines.push(`Defensif: interceptions ${defense?.interceptions?.us ?? 0}, blocs ${defense?.blocks?.us ?? 0}, arrets ${defense?.saves?.us ?? 0}. Adversaire interceptions ${defense?.interceptions?.opp ?? 0}, blocs ${defense?.blocks?.opp ?? 0}, arrets ${defense?.saves?.opp ?? 0}.`);
	lines.push(`Transitions: recups ${transitions?.recoveries?.us ?? 0}, pertes ${transitions?.losses?.us ?? 0}. Adversaire recups ${transitions?.recoveries?.opp ?? 0}, pertes ${transitions?.losses?.opp ?? 0}.`);
	lines.push(`Discipline: fautes commises ${discipline?.foulsCommitted?.us ?? 0}, subies ${discipline?.foulsSuffered?.us ?? 0}.`);
	if (Array.isArray(topPlayers) && topPlayers.length) {
		lines.push("Faits joueurs:");
		topPlayers.forEach((line: string, idx: number) => lines.push(`${idx + 1}. ${line}`));
	}
	lines.push("Reponds en 120-180 mots max.");
	return lines.join("\n");
};

const possessionsafe = (val: any) => (typeof val === "number" && !Number.isNaN(val) ? val : 0);

const generateLocalAnalysis = (payload: any) => {
	const { score, possessionUs, shooting, defense, transitions } = payload ?? {};

	const usScore = score?.us ?? 0;
	const oppScore = score?.opp ?? 0;
	const usPossession = possessionsafe(possessionUs);
	const usShots = shooting?.us ?? 0;
	const oppShots = shooting?.opp ?? 0;
	const interceptions = defense?.interceptions?.us ?? 0;
	const recoveries = transitions?.recoveries?.us ?? 0;

	let summary = "";
	if (usScore > oppScore) {
		summary = `Une victoire solide ${usScore}-${oppScore} qui reflète une belle maîtrise. Avec ${usPossession}% de possession, l'équipe a su dicter son rythme.`;
	} else if (usScore < oppScore) {
		summary = `Défaite ${usScore}-${oppScore} malgré des efforts notables. L'adversaire a su profiter de ses opportunités avec ${oppShots} tirs contre ${usShots} pour nous.`;
	} else {
		summary = `Match nul ${usScore}-${usScore} très disputé. Les deux équipes se sont neutralisées, avec un volume de jeu équilibré (${usPossession}% de possession).`;
	}

	const offensive = usShots > 5
		? `Offensivement, l'équipe a été entreprenante avec ${usShots} tirs tentatives. Il faudra travailler la finition pour convertir ces occasions.`
		: `Le secteur offensif a été timide aujourd'hui (${usShots} tirs seulement). Les circuits de passes doivent être fluidifiés pour trouver plus de verticalité.`;

	const defensive = interceptions > 5 || recoveries > 10
		? `Défensivement, gros travail de harcèlement avec ${interceptions} interceptions et ${recoveries} récupérations. Le bloc est resté compact.`
		: `En défense, attention aux espaces laissés libres. Le bloc doit coulisser plus vite pour empêcher l'adversaire de progresser.`;

	const tactical = `\n\n**Points clés tactiques :**\n- **Pressing** : ${recoveries > 15 ? 'Efficace, continuer à chasser haut.' : 'À intensifier pour récupérer le ballon plus haut.'}\n- **Structure** : ${usPossession > 50 ? 'Bonne occupation du terrain en phase de possession.' : 'Resserer les lignes en phase défensive.'}\n- **Axe de travail** : ${usShots < 3 ? 'La création d\'occasions et la prise de risque dans les 30 derniers mètres.' : 'La gestion des transitions défensives pour éviter les contres.'}`;

	return `${summary}\n\n${offensive}\n${defensive}${tactical}\n\n*(Analyse générée par le moteur expert interne)*`;
};

router.post("/match-report", async (req, res) => {
	if (!req.user) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	const payload = req.body ?? {};

	// Fonction helper pour retourner le rapport local
	const returnLocalReport = () => {
		console.log("Using local analysis fallback");
		const analysis = generateLocalAnalysis(payload);
		return res.json({ analysis, modelUsed: "local-expert-engine" });
	};

	const apiKey = process.env.GEMINI_API_KEY;
	// Si pas de clé, on passe direct en local
	if (!apiKey) {
		return returnLocalReport();
	}

	const model = process.env.GEMINI_MODEL || "gemini-3-pro-preview";
	const fallbackModel = process.env.GEMINI_MODEL_FALLBACK || "gemini-1.5-flash-latest";
	const prompt = buildPrompt(payload);

	try {
		const fetchFn: typeof fetch =
			typeof fetch !== "undefined"
				? fetch
				: ((await import("node-fetch")).default as unknown as typeof fetch);

		const callModel = async (modelName: string) => {
			const resp = await fetchFn(
				`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						contents: [{ parts: [{ text: prompt }] }],
					}),
				}
			);
			const bodyText = await resp.text();
			return { resp, bodyText };
		};

		const first = await callModel(model);
		if (first.resp.ok) {
			const data = JSON.parse(first.bodyText || "{}") as any;
			const analysis = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
			return res.json({ analysis });
		}

		// Si erreur 429 ou 500, tenter le fallback API
		if ((first.resp.status === 429 || first.resp.status >= 500) && fallbackModel && fallbackModel !== model) {
			console.warn("Gemini failing on primary model, trying fallback", model, "->", fallbackModel);
			const second = await callModel(fallbackModel);
			if (second.resp.ok) {
				const data = JSON.parse(second.bodyText || "{}") as any;
				const analysis = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
				return res.json({ analysis, modelUsed: fallbackModel });
			}
		}

		// Si tout échoue (quota, erreur API, etc.), utiliser le générateur local
		console.error("All Gemini models failed, switching to local generation.");
		return returnLocalReport();

	} catch (error) {
		console.error("GenAI Error:", error);
		// En cas d'exception réseau ou autre, fallback local
		return returnLocalReport();
	}
});

export default router;
