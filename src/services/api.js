import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://135.237.191.85:8000',
  headers: {
    'Content-Type': 'application/json'
  }
});

export default apiClient;