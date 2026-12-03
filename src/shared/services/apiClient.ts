// const API_BASE_URL=import.meta.env.VITE_APP_API_URL;

// //apiRequest<T> allows you to tell the function what type of data you expect back.
// export async function apiRequest<T>(
//   endpoint:string,    //I will provide the API endpoint as a string.
//   options:RequestInit={}    //This is where you can provide additional fetch configuration.
// ):Promise<T> {            
//   const token = localStorage.getItem("token");
//   const headers = new Headers(options.headers);

//   headers.set("Content-Type","application/json");
//   if(token){
//     headers.set("Authorization",`Bearer ${token}`);
//   }
// debugger;
//   const response = await fetch(`${API_BASE_URL}${endpoint}`,{
//     ...options,
//     headers,
//   });

//   if(response.status==401){
//     localStorage.removeItem("token");   //If the token is invalid/expired, remove it.
//     window.location.href="/login";        //This redirects the browser to: login
//     throw new Error("Unauthorized");
//   }
//   if(!response.ok){
//     const errorText=await response.text();
//     throw new Error(
//       errorText || `API Error: ${response.status}`
//     );
//   }

//   return response.json();
// }
import api from "./api";
const API_BASE_URL = import.meta.env.VITE_APP_API_URL;


export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  let parsedData: unknown = undefined;
  if (options.body) {
    parsedData =
      typeof options.body === "string"
        ? JSON.parse(options.body)
        : options.body;
  }

  const response = await api.request<T>({
    url: cleanEndpoint,
    method: (options.method as any) || "GET",
    data: parsedData,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    },
  });

  return response.data;
}

/**
 * Basic Auth API request
 *
 * Used for APIs protected by BasicAuthFilter.
 */

export async function basicAuthRequest<T>(
  endpoint: string,
  username: string,
  password: string,
  options: RequestInit = {},
): Promise<T> {
  const cleanBase = API_BASE_URL.replace(/\/+$/, "");

  const cleanEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const targetUrl = `${cleanBase}${cleanEndpoint}`;

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  const credentials = `${username}:${password}`;

  const basicCredentials = btoa(credentials);

  headers.set(
    "Authorization",
    `Basic ${basicCredentials}`,
  );

  const response = await fetch(targetUrl, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      errorText ||
        `API Error: ${response.status}`,
    );
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}