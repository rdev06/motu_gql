
// interface QueryPayload {
//     e: string;
//     q: 'query';
//     m: string;
//     project: Record<string, any>;
// }

import { GraphQLObjectType, GraphQLSchema, isListType } from "graphql";

// interface MutationPayload {
//     e: string;
//     q: 'mutation';
//     m: string;
//     args: Record<string, any>[];
// }

interface QueryPayload {
    e: string;
    q: 'query' | 'mutation';
    m: string;
    project?: Record<string, any>;
    args?: Record<string, any>[];
}


const generatePayload = (parsedQuery: any, schema: GraphQLSchema) => {
    const { operationType, fields, args } = parsedQuery;
    const operationName = Object.keys(fields)[0];
  
    const queryType = schema.getQueryType();
    const mutationType = schema.getMutationType();
    let entityType: GraphQLObjectType | undefined;

    console.log("ENTITY--->",queryType,mutationType,operationType);
  
    // if (operationType === 'query' && queryType) {
    //   entityType = queryType.getFields()[operationName].type as GraphQLObjectType;
    //   console.log("Eeeentity------>",entityType);
    // } else if (operationType === 'mutation' && mutationType) {
    //   entityType = mutationType.getFields()[operationName].type as GraphQLObjectType;
    // }

    const getEntityType = (field: any) => {
        if (isListType(field.type)) {
            return field.type.ofType;
        }
        return field.type;
    };

    if (operationType === 'query' && queryType) {
        const field = queryType.getFields()[operationName];
        if (field) {
            entityType = getEntityType(field);
        } else {
            console.error(`${operationName} not found in Query Type`);
        }
    } else if (operationType === 'mutation' && mutationType) {
        const field = mutationType.getFields()[operationName];
        if (field) {
            entityType = getEntityType(field);
        } else {
            console.error(`${operationName} not found in Mutation Type`);
        }
    }

    const entityName = entityType ? entityType.name : 'Unknown';
    console.log('Entity--->', entityName);

    let payload: QueryPayload = {
        e: entityName,
        q: operationType,
        m: operationName,
    };

    if (operationType === 'query') {
        payload['project'] = mapFields(fields[operationName]);
    } else if (operationType === 'mutation') {
        payload['args'] = [args];
    }

    return payload;


}

function mapFields(fields: any) {
    return fields.reduce((acc: any, field: any) => {
        if (typeof field === 'string') {
            acc[field] = 1;
        } else if (typeof field === 'object') {
            acc[field.name] = mapFields(field.fields);
        }
        return acc;
    }, {});
}

export default generatePayload;