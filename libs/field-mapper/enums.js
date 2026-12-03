/* ============================================================
   libs/field-mapper/enums.js — Data Model Mapping Enums
   ============================================================
   Ported from field-mapper-component/src/js/enums.js
   Removed ES module exports, exposed as window global.
   ============================================================ */
;(function (root) {
  'use strict';

  var DataModelMappingEnums = {
    DATA_MODEL_NODE_TYPE: {
      SOURCE: 'source',
      TARGET: 'target',
      MODEL_PLACEHOLDER: 'model_placeholder'
    },

    DATA_MODEL_TASK_TYPE: {
      SOURCE: 'DATA_MODEL_SOURCE',
      TARGET: 'DATA_MODEL_TARGET'
    },

    DATATYPE_COLORS: {
      number: '#FFE5E5',
      text: '#E5F3FF',
      email: '#FFF5E5',
      date: '#E5FFE5',
      datetime: '#E5FFE5',
      'default': '#EAEAEA'
    },

    COLUMN_STATE: {
      MAPPED: 'mapped',
      UNMAPPED: 'unmapped'
    },

    CONNECTION_DIRECTION: {
      SOURCE: 'src',
      TARGET: 'target'
    }
  };

  root.DataModelMappingEnums = DataModelMappingEnums;
})(window);
