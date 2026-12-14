import { panic } from "../assertions.js";
import { fetch } from "../fetch.js";
import { panicConfig } from "../softr-config.schema.js";

//#region src/codegen/fetch-metadata.ts
function metadataSourceFromEnv(env = process.env) {
	const missing = [
		"SOFTR_STUDIO_API_URL",
		"SOFTR_DATASOURCE_API_URL",
		"SOFTR_APPLICATION_ID",
		"SOFTR_STUDIO_TOKEN"
	].filter((name) => !env[name]?.trim());
	if (missing.length > 0) panic(`Cannot read the app's schema: ${missing.join(", ")} is not set.`);
	return {
		studioApiUrl: withoutTrailingSlash(env.SOFTR_STUDIO_API_URL),
		datasourceApiUrl: withoutTrailingSlash(env.SOFTR_DATASOURCE_API_URL),
		applicationId: env.SOFTR_APPLICATION_ID,
		token: env.SOFTR_STUDIO_TOKEN
	};
}
async function fetchSoftrEnvInput(source, aliases) {
	const { studioApiUrl, datasourceApiUrl, applicationId, token } = source;
	const [registered, userGroups] = await Promise.all([apiFetch(`${studioApiUrl}/v1/applications/${applicationId}/datasources`, token), apiFetch(`${studioApiUrl}/v1/applications/${applicationId}/access-control/user-groups`, token)]);
	const datasources = await Promise.all(registered.map(async ({ name, datasource }) => {
		const metadata = await apiFetch(`${datasourceApiUrl}/v1/datasource/vibe/studio/applications/${applicationId}/datasources/${datasource.id}/metadata`, token);
		return {
			...metadata,
			id: datasource.id,
			tableId: metadata.id,
			name
		};
	}));
	let users = null;
	if (Object.keys(aliases).length > 0) {
		const metadata = await apiFetch(`${datasourceApiUrl}/v1/datasource/vibe/studio/applications/${applicationId}/user-connection/metadata`, token);
		users = {
			tableId: metadata.id,
			name: metadata.name,
			properties: {}
		};
		for (const [alias, fieldId] of Object.entries(aliases)) {
			const field = metadata.fields.find(({ id }) => id === fieldId) ?? panicConfig(`softr.json user.properties.${alias} names "${fieldId}", which is not a field of the users table.`);
			users.properties[alias] = field;
		}
	}
	return {
		datasources,
		userGroups,
		users
	};
}
async function apiFetch(url, token) {
	const response = await fetch(url, { headers: {
		accept: "application/json",
		Authorization: `Bearer ${token}`
	} }).catch(() => panic(`Could not reach ${url}`));
	if (!response.ok) panic(`${url} answered ${response.status}`);
	return await response.json();
}
function withoutTrailingSlash(url) {
	return url.replace(/\/+$/, "");
}

//#endregion
export { fetchSoftrEnvInput, metadataSourceFromEnv };