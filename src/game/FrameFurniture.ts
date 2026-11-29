/** Only these model designs have the per-frame equipment handled by World.
 * All other furniture still renders normally and receives snapshot updates. */
export function frameFurnitureEntries<T extends {userData:{sku?:unknown}}>(models:ReadonlyMap<number,T>):[number,T][]{
 return [...models].filter(([,model])=>model.userData.sku==='hobby-workbench'||model.userData.sku==='oasis-pool'||model.userData.sku==='leisure-tennis');
}
