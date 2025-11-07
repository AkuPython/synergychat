import http from 'k6/http';
import { sleep } from 'k6';
import { expect } from "https://jslib.k6.io/k6-testing/0.5.0/index.js";

export const options = {
	vus: 10,
	duration: '30s',
};

export default function() {
	/*
	const payload = JSON.stringify({
		AuthorUsername: 'aaa',
		Text: '/stats',
	});

	const params = {
		headers: {
			'Content-Type': 'application/json',
		},
	};
	*/
	// let res = http.post('http://synchat.internal/messages', payload, params);
	let res = http.post('http://synchat.internal/');
	expect.soft(res.status).toBe(200);
	// sleep(0.1);
}
