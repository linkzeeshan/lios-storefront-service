import swaggerJSDoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'LIOS Storefront Service API',
            version: '1.0.0',
            description: 'OpenAPI documentation for LIOS storefront service'
        }
    },
    apis: ['./src/**/*.ts']
};

export const swaggerSpec = swaggerJSDoc(options);
