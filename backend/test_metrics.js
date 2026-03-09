import { metricsStore } from './utils/metricsStore.js';

console.log("Initial requests count:", metricsStore.requests.length);

const id = metricsStore.addRequest({ apiType: 'test', status: 'success' });
console.log("Added request with ID:", id);
console.log("Requests count after addition:", metricsStore.requests.length);

const found = metricsStore.getRequestById(id);
console.log("Found request:", found ? "Yes" : "No");

const updateStatus = metricsStore.updateRequest(id, { note: 'updated' });
console.log("Update success:", updateStatus);

const updatedFound = metricsStore.getRequestById(id);
console.log("Updated request note:", updatedFound?.note);
