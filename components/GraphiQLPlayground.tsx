"use client";

import React, { useEffect, useState } from 'react';
import { GraphiQL } from 'graphiql';
import 'graphiql/graphiql.css';
import { buildSchema, GraphQLSchema, parse } from 'graphql';
import { fetchApiDocs } from '../services/apiService';
import jsonToSDL from '../utils/jsonToSDL';
import { specifiedRules, ValidationContext } from 'graphql/validation';
import { BsArrowRepeat } from 'react-icons/bs';
import { useDispatch } from 'react-redux';
import { setMessage } from '@/store/slices/statusSlice';
import StatusPlaceholder from './StatusPlaceholder';
import parseQuery from '@/utils/parseQuery';
import generatePayload from '@/utils/generatePayload';
import axios from 'axios';

const GraphiQLPlayground: React.FC = () => {
  const dispatch = useDispatch();

  const [schema, setSchema] = useState<GraphQLSchema | null>(null);
  const [apiEndpoint, setApiEndpoint] = useState<string>('http://15.185.193.197:4026/api');

  const updateMessage = (message: string) => {
    return dispatch(setMessage(message));
  }

  const fetchData = async () => {
    if (apiEndpoint) {
      try {
        // Fetch the existing SDL from the server
        updateMessage('Fetching JSON schema');
        const docs = await fetchApiDocs(apiEndpoint);
        // Convert JSON to SDL
        console.info(docs);
        
        const sdl = await jsonToSDL(docs, updateMessage);
        sdl && setTimeout(() => { updateMessage(`SDL generated`); }, 300);
        console.log("FINAL SDL---->", sdl);
        // Build schema from SDL
        // console.log("SDL",sdl);
        sdl && setTimeout(() => { updateMessage(`Building Graphql Schema`); }, 300);
        setSchema(buildSchema(sdl));
      } catch (error) {
        console.error("Error fetching or building schema:", error);
        updateMessage(`Error fetching or building schema`);
        setSchema(null);
      }
    }
  };

  useEffect(() => {
    schema && setTimeout(() => { updateMessage(`GraphQL Schema Built`); }, 300);
  }, [schema]);

  // const customValidationRules: ValidationRule[] = specifiedRules.filter(rule => rule == ScalarLeafsRule);
  // console.log("specifiedRules",specifiedRules,customValidationRules);

  // //   const validateSchema = (schema: GraphQLSchema, documentAST: any) => {
  // //     const errors = validate(schema, documentAST, specifiedRules.filter(rule => rule.name !== 'KnownTypeNamesRule'));
  // //     return errors;
  // //   };

  const ignoreUnknownTypeRule = (context: ValidationContext) => {
    return {
      NamedType(node: any) {
        const typeName = node.name.value;
        const type = context.getSchema().getType(typeName);
        if (!type) {
          // Ignore unknown types, no error will be added
          return;
        }
      }
    };
  };

  const customValidationRules = [...specifiedRules, ignoreUnknownTypeRule];

  const transformPayloadToGraphQL = (payload: any) => {
    const { e, q, m, args } = payload;
    console.log("payload", payload, args);
    const inputFields = args.map((arg: any) => {
      const fields = Object.entries(arg)
        .map(([key, value]) => `${key}: "${value}"`)
        .join(", ");
      return `{${fields}}`;
    }).join(", ");

    return `${q} {
      ${m}${e}(input: ${inputFields}) {
        message
        refId
      }
    }`;
  };

  // const fetcher = async (graphQLParams: any) => {
  //   JSON.stringify({ query: transformPayloadToGraphQL(graphQLParams) });
  //   // try {
  //   //   const response = await fetch(apiEndpoint, {
  //   //     method: 'POST',
  //   //     headers: {
  //   //       'Content-Type': 'application/json',
  //   //     },
  //   //     body: JSON.stringify({ query: transformPayloadToGraphQL(graphQLParams) }),
  //   //   });
  //   //   return response.json();
  //   // } catch (error) {
  //   //   return { data: null, errors: [{ message: error.message }] };
  //   // }
  // };

  // const pay = {
  //   "e": "User",
  //   "q": "mutation",
  //   "m": "create",
  //   "args": [
  //     {
  //       "firstName": "John",
  //       "lastName": "Doe",
  //       "email": "john.doe@gmail.com",
  //       "mobile": 917050474821
  //     }
  //   ]
  // };

  // const pay2 = {
  //   "e": "Organisation",
  //   "q": "query",
  //   "m": "myOrganisation",
  //   "project": {
  //     "name": 1,
  //     "createdBy": {

  //     }
  //   }
  // };

  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NjRjYmUyZTE3NzBlNmNhZGI2NzZhNTEiLCJkZWZhdWx0TGFuZ3VhZ2UiOiJlbiIsImlhdCI6MTcxOTM4NzMzMiwiZXhwIjoxNzIxOTc5MzMyfQ.SQ2vdGyae4ohJC8Shr91HQFWxvpoddJ0yfbLFeMt0tQ';

  const fetcher = async (graphQLParams: any): Promise<any> => {

    if (!schema) {
      throw new Error('Schema not loaded');
    }

    try {
      console.log("GQLPARAMS", graphQLParams);

      let payload;
      if (graphQLParams && graphQLParams.query) {
        const queryParsed = parseQuery(graphQLParams.query);
        if (queryParsed) {
          payload = generatePayload(queryParsed,schema);
          console.log("PAYLOAD------->", payload);
        }
      }

      if (!payload) {
        throw new Error('Failed to generate payload');
      }

      const response = await axios.post(apiEndpoint, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status !== 200) {
        throw new Error(`ERROR ${response.status}`);
      }

      return response.data;
    } catch (error: any) {
      const {response} = error;
      console.error('Error in fetcher:', error);
      return {
        errors: [{ message: response?.data?.message || error.message || 'err occurred' }],
      };
    }
  };


  //    const yu = {
  //     "operationType": "query",
  //     "operationName": "UnnamedOperation",
  //     "fields": {
  //         "myOrganisation": [
  //             "name",
  //             "isDeleted",
  //             "email",
  //             "mobile"
  //         ]
  //     },
  //     "args": {
  //         "sort": {
  //             "sort": "desc",
  //             "limit": 10,
  //             "skip": 0
  //         }
  //     }
  // };


  // try {
  //   const response = await fetch(apiEndpoint, {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(graphQLParams),
  //   });
  //   return response.json();
  // } catch (error) {
  //   return { data: null, errors: [{ message: 'error.message' }] };
  // }
  // };

  return (
    <div style={{ height: '100vh', backgroundColor: '#1e1e1e' }}>
      <div className="input-container">
        <div className='input-field'>
          <input
            type="text"
            placeholder="Enter API Endpoint"
            value={apiEndpoint}
            onChange={(e) => setApiEndpoint(e.target.value)}
          />
          <StatusPlaceholder />
        </div>
        <button onClick={() => fetchData()}>
          <BsArrowRepeat />
        </button>
      </div>
      {/* {schema && ( */}
      <GraphiQL
        fetcher={fetcher}
        dangerouslyAssumeSchemaIsValid
        schema={schema}
        validationRules={customValidationRules}
        schemaDescription={true}
      >
        <GraphiQL.Logo>
          <div style={{ display: 'none' }}></div>
        </GraphiQL.Logo>
        {/* <GraphiQL.Toolbar/> */}
      </GraphiQL>
      {/* )} */}
    </div>

  );
};

export default GraphiQLPlayground;