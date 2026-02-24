# chitvichitAI Technical Architecture

## System Overview

chitvichitAI is designed as a modern, scalable data visualization platform that combines the power of AI with intuitive dashboard building capabilities. The architecture follows a microservices-inspired approach with clear separation of concerns between data processing, visualization generation, and AI-powered features.

## Core Architecture Principles

### 1. Modular Design
- **Separation of Concerns**: Clear boundaries between data, visualization, and AI components
- **Plugin Architecture**: Extensible component system for charts and dashboard widgets
- **API-First**: All functionality exposed through RESTful APIs

### 2. Scalability
- **Stateless Backend**: Session-independent request handling
- **Caching Strategy**: Intelligent caching of computed visualizations and AI results
- **Horizontal Scaling**: Load balancer-ready architecture

### 3. AI Integration
- **Natural Language Processing**: Advanced prompt understanding and intent recognition
- **Machine Learning Pipeline**: Automated pattern detection and recommendation engine
- **Semantic Understanding**: Context-aware data column mapping and visualization suggestions

## Backend Architecture

### Flask Application Structure

```python
# Main Application (main.py)
app = Flask(__name__)
app.register_blueprint(data_bp, url_prefix='/api/data')
app.register_blueprint(viz_bp, url_prefix='/api/viz')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
app.register_blueprint(ai_dashboard_bp, url_prefix='/api/ai-dashboard')
app.register_blueprint(ai_bp, url_prefix='/api/ai')
```

### Data Processing Layer

#### Data Upload and Validation
```python
class DataProcessor:
    def process_upload(self, file):
        # 1. File validation and type detection
        # 2. Data parsing (CSV, Excel, JSON)
        # 3. Schema inference and column typing
        # 4. Data quality assessment
        # 5. Preview generation
        return processed_dataset
```

#### Column Type Detection
```python
def detect_column_types(df):
    column_types = {}
    for column in df.columns:
        if is_datetime_column(df[column]):
            column_types[column] = 'datetime'
        elif is_numeric_column(df[column]):
            column_types[column] = 'numeric'
        elif is_categorical_column(df[column]):
            column_types[column] = 'categorical'
        else:
            column_types[column] = 'text'
    return column_types
```

### Visualization Engine

#### Chart Generation Pipeline
```python
class ChartGenerator:
    def create_chart(self, config):
        # 1. Data filtering and aggregation
        # 2. Chart type-specific processing
        # 3. Plotly figure generation
        # 4. Styling and customization
        # 5. Interactivity configuration
        return plotly_figure
```

#### Supported Chart Types
- **Statistical Charts**: Scatter plots, histograms, box plots, violin plots
- **Categorical Charts**: Bar charts, pie charts, treemaps, sunburst
- **Time Series**: Line charts, area charts, candlestick, OHLC
- **Specialized**: Heatmaps, 3D plots, geographic maps, network graphs

### Dashboard Management System

#### Dashboard Schema
```python
dashboard_schema = {
    "id": "unique_identifier",
    "name": "Dashboard Name",
    "description": "Dashboard description",
    "dataset_id": "associated_dataset",
    "layout": {
        "grid_cols": 12,
        "grid_rows": 8,
        "components": [
            {
                "id": "component_id",
                "type": "chart_type",
                "position": {"x": 0, "y": 0, "w": 4, "h": 3},
                "config": {
                    "title": "Component Title",
                    "x_column": "column_name",
                    "y_column": "column_name",
                    "aggregation": "sum|mean|count"
                }
            }
        ]
    },
    "filters": [
        {
            "id": "filter_id",
            "type": "date_range|multi_select|slider",
            "column": "column_name",
            "label": "Filter Label"
        }
    ]
}
```

#### Component Rendering Engine
```python
class ComponentRenderer:
    def render_component(self, component, dataset, filters):
        # 1. Apply filters to dataset
        # 2. Execute component-specific logic
        # 3. Generate visualization or data
        # 4. Return rendered component
        return rendered_component
```

## AI-Powered Features

### Natural Language Dashboard Generation

#### Prompt Analysis Pipeline
```python
class PromptAnalyzer:
    def analyze_prompt(self, prompt, dataset_columns):
        # 1. Intent classification
        intent = self.classify_intent(prompt)
        
        # 2. Entity extraction
        entities = self.extract_entities(prompt)
        
        # 3. Column mapping
        column_mappings = self.map_columns(entities, dataset_columns)
        
        # 4. Dashboard type detection
        dashboard_type = self.detect_dashboard_type(prompt, column_mappings)
        
        return {
            'intent': intent,
            'entities': entities,
            'column_mappings': column_mappings,
            'dashboard_type': dashboard_type
        }
```

#### Dashboard Generation Algorithm
```python
def generate_dashboard_from_prompt(prompt, dataset_id):
    # 1. Analyze prompt and extract requirements
    analysis = PromptAnalyzer().analyze_prompt(prompt, dataset.columns)
    
    # 2. Select appropriate template
    template = select_template(analysis['dashboard_type'])
    
    # 3. Map template components to actual columns
    mapped_components = map_template_to_data(template, analysis['column_mappings'])
    
    # 4. Generate dashboard configuration
    dashboard_config = create_dashboard_config(mapped_components)
    
    # 5. Validate and optimize layout
    optimized_config = optimize_layout(dashboard_config)
    
    return optimized_config
```

### Semantic Column Mapping

#### Column Similarity Algorithm
```python
class ColumnMapper:
    def __init__(self):
        self.semantic_patterns = {
            'sales': ['sales', 'revenue', 'amount', 'total', 'price'],
            'date': ['date', 'time', 'timestamp', 'created_at'],
            'category': ['category', 'type', 'class', 'group'],
            'region': ['region', 'location', 'area', 'state', 'country']
        }
    
    def find_best_match(self, target_column, available_columns):
        # 1. Exact match
        # 2. Substring match
        # 3. Semantic similarity
        # 4. Pattern matching
        return best_match_column
```

### AI Recommendation Engine

#### Dashboard Improvement Suggestions
```python
class RecommendationEngine:
    def suggest_improvements(self, dashboard, dataset):
        suggestions = []
        
        # 1. Missing component types
        if not has_metric_cards(dashboard):
            suggestions.append(suggest_metric_cards(dataset))
        
        # 2. Layout optimization
        if is_layout_crowded(dashboard):
            suggestions.append(suggest_layout_improvements())
        
        # 3. Filter recommendations
        if not has_filters(dashboard) and has_categorical_columns(dataset):
            suggestions.append(suggest_filters(dataset))
        
        # 4. Chart type optimization
        for component in dashboard.components:
            if can_improve_chart_type(component, dataset):
                suggestions.append(suggest_better_chart_type(component))
        
        return suggestions
```

## Frontend Architecture

### React Component Hierarchy

```
App
├── Header (Navigation)
├── Router
│   ├── Dashboard (Overview)
│   ├── DataUpload (File handling)
│   ├── Visualization (Chart creation)
│   ├── DashboardBuilder
│   │   ├── ComponentLibrary (Draggable components)
│   │   ├── DashboardCanvas (Grid layout)
│   │   │   ├── DashboardComponent (Individual widgets)
│   │   │   └── ComponentConfigPanel (Settings)
│   │   ├── TemplateSelector (Pre-built templates)
│   │   ├── AIPromptDialog (AI generation)
│   │   └── DashboardPreview (Rendered view)
│   └── AIChat (Natural language queries)
└── Toaster (Notifications)
```

### State Management

#### Global State Structure
```javascript
const AppState = {
  datasets: [
    {
      id: 'dataset_1',
      name: 'Sales Data',
      columns: ['date', 'product', 'sales', 'region'],
      shape: [1000, 4],
      preview: [...],
      column_types: {...}
    }
  ],
  currentDataset: dataset_object,
  dashboards: [...],
  currentDashboard: dashboard_object
}
```

#### Component State Management
```javascript
// Dashboard Builder State
const DashboardBuilderState = {
  dashboardConfig: {
    name: 'Dashboard Name',
    layout: { components: [...] },
    filters: [...]
  },
  selectedComponent: component_object,
  previewMode: false,
  showTemplates: false,
  showAIPrompt: false
}
```

### Drag and Drop System

#### React DnD Implementation
```javascript
// Draggable Component
const DraggableComponent = ({ componentType }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'component',
    item: { componentType },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }))
  
  return <div ref={drag}>...</div>
}

// Drop Target Canvas
const DashboardCanvas = () => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'component',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset()
      const position = calculateGridPosition(offset)
      addComponentAtPosition(item.componentType, position)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }))
  
  return <div ref={drop}>...</div>
}
```

### Grid Layout System

#### React Grid Layout Configuration
```javascript
const GridLayoutConfig = {
  className: "layout",
  layouts: { lg: layoutItems },
  breakpoints: { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 },
  cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
  rowHeight: 60,
  margin: [16, 16],
  containerPadding: [16, 16],
  isDraggable: true,
  isResizable: true,
  onLayoutChange: handleLayoutChange
}
```

## Data Flow Architecture

### Request Flow Diagram
```
Frontend Request → Flask Router → Blueprint Handler → Data Processor → Response
                                      ↓
                              AI Engine (if needed)
                                      ↓
                              Visualization Engine
                                      ↓
                              Cache Layer
```

### Dashboard Rendering Flow
```
1. User requests dashboard render
2. Backend retrieves dashboard configuration
3. For each component:
   a. Apply filters to dataset
   b. Execute component-specific logic
   c. Generate visualization data
   d. Cache result
4. Return rendered components to frontend
5. Frontend renders components in grid layout
```

### AI Generation Flow
```
1. User submits natural language prompt
2. Prompt analyzer extracts intent and entities
3. Column mapper matches entities to dataset columns
4. Template selector chooses appropriate dashboard type
5. Component generator creates dashboard configuration
6. Layout optimizer arranges components
7. Dashboard is created and returned to user
```

## Performance Optimization

### Backend Optimizations

#### Caching Strategy
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def generate_chart_data(dataset_id, chart_config_hash):
    # Expensive chart generation cached by configuration
    return chart_data

# Redis caching for dashboard renders
def cache_dashboard_render(dashboard_id, filters_hash, result):
    redis_client.setex(f"dashboard:{dashboard_id}:{filters_hash}", 300, result)
```

#### Data Processing Optimization
```python
# Chunked processing for large datasets
def process_large_dataset(df, chunk_size=10000):
    for chunk in pd.read_csv(file, chunksize=chunk_size):
        yield process_chunk(chunk)

# Lazy loading for dataset previews
def get_dataset_preview(dataset_id, limit=100):
    return datasets[dataset_id]['data'].head(limit)
```

### Frontend Optimizations

#### Component Virtualization
```javascript
// Virtual scrolling for large data tables
import { FixedSizeList as List } from 'react-window'

const VirtualizedTable = ({ data }) => (
  <List
    height={400}
    itemCount={data.length}
    itemSize={35}
    itemData={data}
  >
    {Row}
  </List>
)
```

#### Memoization and Optimization
```javascript
// Memoized chart components
const MemoizedChart = React.memo(({ data, config }) => (
  <Plot data={data} layout={config} />
), (prevProps, nextProps) => {
  return JSON.stringify(prevProps) === JSON.stringify(nextProps)
})

// Debounced configuration updates
const debouncedUpdateConfig = useCallback(
  debounce((config) => onUpdateComponent(componentId, config), 300),
  [componentId, onUpdateComponent]
)
```

## Security Considerations

### Data Security
- **File Upload Validation**: Strict file type and size limits
- **Data Sanitization**: SQL injection and XSS prevention
- **Access Control**: Role-based permissions for datasets and dashboards

### API Security
- **Rate Limiting**: Prevent API abuse and DoS attacks
- **Input Validation**: Comprehensive request validation
- **CORS Configuration**: Controlled cross-origin access

### AI Security
- **Prompt Injection Prevention**: Sanitize and validate AI prompts
- **Output Filtering**: Ensure AI-generated content is safe
- **Resource Limits**: Prevent AI operations from consuming excessive resources

## Scalability Architecture

### Horizontal Scaling
```yaml
# Docker Compose for scaled deployment
version: '3.8'
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    depends_on:
      - backend
  
  backend:
    build: ./backend
    deploy:
      replicas: 3
    environment:
      - DATABASE_URL=postgresql://...
      - REDIS_URL=redis://...
  
  redis:
    image: redis:alpine
  
  postgres:
    image: postgres:13
```

### Database Scaling
```python
# Database connection pooling
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True
)
```

## Monitoring and Observability

### Application Metrics
```python
# Custom metrics collection
from prometheus_client import Counter, Histogram, Gauge

dashboard_renders = Counter('dashboard_renders_total', 'Total dashboard renders')
chart_generation_time = Histogram('chart_generation_seconds', 'Chart generation time')
active_users = Gauge('active_users', 'Number of active users')
```

### Logging Strategy
```python
import structlog

logger = structlog.get_logger()

def log_dashboard_creation(dashboard_id, user_id, components_count):
    logger.info(
        "dashboard_created",
        dashboard_id=dashboard_id,
        user_id=user_id,
        components_count=components_count
    )
```

## Future Enhancements

### Advanced AI Features
- **Automated Insight Generation**: AI-powered data story telling
- **Anomaly Detection**: Automatic identification of data outliers
- **Predictive Analytics**: Forecasting and trend prediction
- **Natural Language Explanations**: AI-generated insights in plain English

### Enhanced Visualization
- **Real-time Data Streaming**: Live dashboard updates
- **Advanced Chart Types**: Sankey diagrams, network graphs, 3D visualizations
- **Custom Visualizations**: Plugin system for custom chart types
- **Collaborative Features**: Real-time collaboration and sharing

### Enterprise Features
- **Single Sign-On (SSO)**: Enterprise authentication integration
- **Advanced Permissions**: Fine-grained access control
- **Audit Logging**: Comprehensive activity tracking
- **Data Governance**: Data lineage and compliance features

This architecture provides a solid foundation for a scalable, maintainable, and feature-rich data visualization platform that can compete with industry leaders while remaining open-source and customizable.

