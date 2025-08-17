const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');

// Importamos tu app
const app = require('../index'); // o la ruta correcta según tu estructura

describe('GET /api/saludo', () => {
  it('debe devolver un saludo con status 200', async () => {
    const res = await request(app).get('/api/saludo');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('mensaje');
  });
});
