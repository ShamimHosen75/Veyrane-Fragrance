/** React 18 has no typed `inert` prop; it must be passed as an empty-string attribute. */
export const inertProps = (inert: boolean): Record<string, string> => (inert ? { inert: '' } : {});
