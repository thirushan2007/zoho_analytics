# DataModelMapping — API Reference

> Copied from the live product component. See `README.md` for proto-specific notes.
> The API is identical; only the rendering layer differs (SVG connections instead of Lyte Connect).

## Quick Start

```javascript
var mapper = new DataModelMapping({
    container: document.getElementById('my-container'),
    data: {
        sources: [{ id: 'src1', name: 'Source Table', columns: [...] }],
        targets: [{ id: 'tgt1', name: 'Target Model', columns: [...] }],
        mappings: []
    },
    onConnectionCreate: function(details) { console.log('Connected:', details); },
    onConnectionDelete: function(details) { console.log('Deleted:', details); },
    onRenderComplete: function() { console.log('Ready'); }
});
mapper.render();
```

## Constructor Options

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `container` | HTMLElement | Yes | DOM element to render into |
| `data` | Object | Yes | `{ sources[], targets[], mappings[], placeholderContent? }` |
| `onNodeClick` | Function | No | `(tableId, element, event)` |
| `onActionClick` | Function | No | `({ action, tableId, tableName, tableElement })` |
| `onConnectionCreate` | Function | No | `({ sourceTableId, targetTableId, sourceColumnId, sourceColumnName, targetColumnId, targetColumnName })` |
| `onConnectionDelete` | Function | No | `({ sourceTableId, targetTableId, sourceColumnId, targetColumnId, sourceColumnName, targetColumnName })` |
| `onNewColumnCreate` | Function | No | `({ targetTableId, newColumn, sourceTableId, sourceColumnId, sourceColumnName })` |
| `onAddModelClick` | Function | No | No params |
| `onRenderComplete` | Function | No | No params |
| `onSubPanelOpen` | Function | No | `({ action, tableId, tableName, title })` — fired when a node header action (`filter`, `path`, `merge`, `pii`, `advanced`) is clicked. The component does **not** build any panel; the host owns panel creation, layout, and lifecycle. |

## Methods

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `render(newData?)` | Optional new data object | void | Initial render or full refresh with new data |
| `refresh(newData)` | Data object | void | Alias for `render(newData)` |
| `getData()` | — | `{ tables[], mappings[] }` | Current state snapshot |
| `getNode(tableId)` | String | HTMLElement\|null | DOM element for a table node |
| `connectNodes(params)` | `{ sourceElement, targetElement, type? }` | void | Programmatic connection |
| `clearCanvas()` | — | void | Remove all nodes and connections |
| `destroy()` | — | void | Full cleanup |

## Data Structures

### Table: `{ id, name, columns[], iconContent?, allowNewColumns?, actions?[] }`
### Column: `{ id, name, datatype?, isPrimaryKey?, iconContent? }`
### Mapping: `{ sourceTableId, targetTableId, columnMappings[{ sourceColumnId, targetColumnId }] }`

## Supported Datatypes

`text`, `number`, `email`, `date`, `datetime`, `time`, `boolean`, `duration`, `url`, `map`, `list`, `currency`, `temperature`, `length`
