import "./_runtime_warn.mjs";
const publicAssetBases = [];
const isPublicAssetURL = () => false;
const isPublicAssetBaseURL = () => false;
const getPublicAssetMeta = () => null;
const readAsset = async () => {
	throw new Error("Asset not found");
};
const getAsset = () => null;
const hasAsset = () => false;
const hasEncodedVariants = () => false;
const resolveAsset = () => void 0;
export { getAsset, getPublicAssetMeta, hasAsset, hasEncodedVariants, isPublicAssetBaseURL, isPublicAssetURL, publicAssetBases, readAsset, resolveAsset };
