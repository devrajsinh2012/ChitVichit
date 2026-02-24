from flask import Blueprint, jsonify, request
import json
import uuid
from datetime import datetime
from src.routes.data import datasets
from src.routes.visualization import create_chart

dashboard_bp = Blueprint('dashboard', __name__)

# In-memory storage for dashboards (in production, use a database)
dashboards = {}
dashboard_templates = {}

# Initialize some default templates
def initialize_templates():
    """Initialize default dashboard templates"""
    
    # Sales Dashboard Template
    sales_template = {
        'id': 'sales_dashboard',
        'name': 'Sales Analytics Dashboard',
        'description': 'Comprehensive sales performance dashboard with key metrics',
        'category': 'Business',
        'layout': {
            'grid_cols': 12,
            'grid_rows': 8,
            'components': [
                {
                    'id': 'sales_overview',
                    'type': 'metric_card',
                    'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2},
                    'config': {
                        'title': 'Total Sales',
                        'metric_column': 'sales',
                        'aggregation': 'sum',
                        'format': 'currency'
                    }
                },
                {
                    'id': 'sales_trend',
                    'type': 'line_chart',
                    'position': {'x': 3, 'y': 0, 'w': 6, 'h': 4},
                    'config': {
                        'title': 'Sales Trend Over Time',
                        'chart_type': 'line',
                        'x_column': 'date',
                        'y_column': 'sales'
                    }
                },
                {
                    'id': 'top_products',
                    'type': 'bar_chart',
                    'position': {'x': 9, 'y': 0, 'w': 3, 'h': 4},
                    'config': {
                        'title': 'Top Products',
                        'chart_type': 'bar',
                        'x_column': 'product',
                        'y_column': 'sales',
                        'limit': 10
                    }
                },
                {
                    'id': 'regional_sales',
                    'type': 'pie_chart',
                    'position': {'x': 0, 'y': 4, 'w': 4, 'h': 4},
                    'config': {
                        'title': 'Sales by Region',
                        'chart_type': 'pie',
                        'x_column': 'region'
                    }
                },
                {
                    'id': 'sales_table',
                    'type': 'data_table',
                    'position': {'x': 4, 'y': 4, 'w': 8, 'h': 4},
                    'config': {
                        'title': 'Recent Transactions',
                        'columns': ['date', 'product', 'customer', 'sales', 'region'],
                        'limit': 20,
                        'sort_by': 'date',
                        'sort_order': 'desc'
                    }
                }
            ]
        },
        'filters': [
            {
                'id': 'date_filter',
                'type': 'date_range',
                'column': 'date',
                'label': 'Date Range'
            },
            {
                'id': 'region_filter',
                'type': 'multi_select',
                'column': 'region',
                'label': 'Region'
            }
        ]
    }
    
    # Marketing Dashboard Template
    marketing_template = {
        'id': 'marketing_dashboard',
        'name': 'Marketing Performance Dashboard',
        'description': 'Track marketing campaigns, conversions, and ROI',
        'category': 'Marketing',
        'layout': {
            'grid_cols': 12,
            'grid_rows': 8,
            'components': [
                {
                    'id': 'conversion_rate',
                    'type': 'metric_card',
                    'position': {'x': 0, 'y': 0, 'w': 2, 'h': 2},
                    'config': {
                        'title': 'Conversion Rate',
                        'metric_column': 'conversion_rate',
                        'aggregation': 'mean',
                        'format': 'percentage'
                    }
                },
                {
                    'id': 'campaign_performance',
                    'type': 'bar_chart',
                    'position': {'x': 2, 'y': 0, 'w': 5, 'h': 4},
                    'config': {
                        'title': 'Campaign Performance',
                        'chart_type': 'bar',
                        'x_column': 'campaign',
                        'y_column': 'clicks'
                    }
                },
                {
                    'id': 'traffic_sources',
                    'type': 'pie_chart',
                    'position': {'x': 7, 'y': 0, 'w': 5, 'h': 4},
                    'config': {
                        'title': 'Traffic Sources',
                        'chart_type': 'pie',
                        'x_column': 'source'
                    }
                }
            ]
        }
    }
    
    # Financial Dashboard Template
    financial_template = {
        'id': 'financial_dashboard',
        'name': 'Financial Overview Dashboard',
        'description': 'Monitor revenue, expenses, and financial KPIs',
        'category': 'Finance',
        'layout': {
            'grid_cols': 12,
            'grid_rows': 8,
            'components': [
                {
                    'id': 'revenue_metric',
                    'type': 'metric_card',
                    'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2},
                    'config': {
                        'title': 'Total Revenue',
                        'metric_column': 'revenue',
                        'aggregation': 'sum',
                        'format': 'currency'
                    }
                },
                {
                    'id': 'profit_margin',
                    'type': 'metric_card',
                    'position': {'x': 3, 'y': 0, 'w': 3, 'h': 2},
                    'config': {
                        'title': 'Profit Margin',
                        'metric_column': 'profit_margin',
                        'aggregation': 'mean',
                        'format': 'percentage'
                    }
                },
                {
                    'id': 'revenue_trend',
                    'type': 'line_chart',
                    'position': {'x': 0, 'y': 2, 'w': 8, 'h': 4},
                    'config': {
                        'title': 'Revenue Trend',
                        'chart_type': 'line',
                        'x_column': 'month',
                        'y_column': 'revenue'
                    }
                }
            ]
        }
    }
    
    dashboard_templates['sales_dashboard'] = sales_template
    dashboard_templates['marketing_dashboard'] = marketing_template
    dashboard_templates['financial_dashboard'] = financial_template

# Initialize templates on module load
initialize_templates()

@dashboard_bp.route('/templates', methods=['GET'])
def get_dashboard_templates():
    """Get all available dashboard templates"""
    return jsonify(list(dashboard_templates.values()))

@dashboard_bp.route('/templates/<template_id>', methods=['GET'])
def get_dashboard_template(template_id):
    """Get a specific dashboard template"""
    if template_id not in dashboard_templates:
        return jsonify({'error': 'Template not found'}), 404
    
    return jsonify(dashboard_templates[template_id])

@dashboard_bp.route('/create', methods=['POST'])
def create_dashboard():
    """Create a new dashboard"""
    try:
        data = request.json
        dashboard_id = str(uuid.uuid4())
        
        dashboard = {
            'id': dashboard_id,
            'name': data.get('name', 'Untitled Dashboard'),
            'description': data.get('description', ''),
            'dataset_id': data.get('dataset_id'),
            'template_id': data.get('template_id'),
            'layout': data.get('layout', {
                'grid_cols': 12,
                'grid_rows': 8,
                'components': []
            }),
            'filters': data.get('filters', []),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        # If creating from template, copy template layout
        if dashboard['template_id'] and dashboard['template_id'] in dashboard_templates:
            template = dashboard_templates[dashboard['template_id']]
            dashboard['layout'] = template['layout'].copy()
            dashboard['filters'] = template.get('filters', []).copy()
        
        dashboards[dashboard_id] = dashboard
        
        return jsonify(dashboard), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/', methods=['GET'])
def get_dashboards():
    """Get all dashboards"""
    return jsonify(list(dashboards.values()))

@dashboard_bp.route('/<dashboard_id>', methods=['GET'])
def get_dashboard(dashboard_id):
    """Get a specific dashboard"""
    if dashboard_id not in dashboards:
        return jsonify({'error': 'Dashboard not found'}), 404
    
    return jsonify(dashboards[dashboard_id])

@dashboard_bp.route('/<dashboard_id>', methods=['PUT'])
def update_dashboard(dashboard_id):
    """Update a dashboard"""
    try:
        if dashboard_id not in dashboards:
            return jsonify({'error': 'Dashboard not found'}), 404
        
        data = request.json
        dashboard = dashboards[dashboard_id]
        
        # Update fields
        dashboard['name'] = data.get('name', dashboard['name'])
        dashboard['description'] = data.get('description', dashboard['description'])
        dashboard['layout'] = data.get('layout', dashboard['layout'])
        dashboard['filters'] = data.get('filters', dashboard['filters'])
        dashboard['updated_at'] = datetime.now().isoformat()
        
        return jsonify(dashboard)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/<dashboard_id>', methods=['DELETE'])
def delete_dashboard(dashboard_id):
    """Delete a dashboard"""
    if dashboard_id not in dashboards:
        return jsonify({'error': 'Dashboard not found'}), 404
    
    del dashboards[dashboard_id]
    return '', 204

@dashboard_bp.route('/<dashboard_id>/render', methods=['POST'])
def render_dashboard(dashboard_id):
    """Render a dashboard with data"""
    try:
        if dashboard_id not in dashboards:
            return jsonify({'error': 'Dashboard not found'}), 404
        
        dashboard = dashboards[dashboard_id]
        dataset_id = dashboard.get('dataset_id')
        
        if not dataset_id or dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        # Apply filters from request
        filters = request.json.get('filters', {})
        
        rendered_components = []
        
        for component in dashboard['layout']['components']:
            try:
                rendered_component = render_component(component, dataset_id, filters)
                rendered_components.append(rendered_component)
            except Exception as e:
                # If component fails, add error info but continue
                rendered_components.append({
                    'id': component['id'],
                    'type': component['type'],
                    'error': str(e),
                    'position': component['position']
                })
        
        return jsonify({
            'dashboard': dashboard,
            'components': rendered_components
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def render_component(component, dataset_id, filters=None):
    """Render a single dashboard component"""
    component_type = component['type']
    config = component['config']
    
    if component_type in ['line_chart', 'bar_chart', 'scatter_chart', 'pie_chart']:
        # Create chart using existing visualization logic
        chart_config = {
            'dataset_id': dataset_id,
            'chart_type': component_type.replace('_chart', ''),
            'x_column': config.get('x_column'),
            'y_column': config.get('y_column'),
            'color_column': config.get('color_column'),
            'title': config.get('title'),
            'filters': filters or []
        }
        
        # Use existing chart creation logic
        from src.routes.visualization import create_chart_data
        chart_data = create_chart_data(chart_config)
        
        return {
            'id': component['id'],
            'type': component_type,
            'position': component['position'],
            'data': chart_data,
            'config': config
        }
    
    elif component_type == 'metric_card':
        # Calculate metric
        dataset = datasets[dataset_id]['data'].copy()
        
        # Apply filters
        if filters:
            for filter_key, filter_value in filters.items():
                if filter_key in dataset.columns:
                    dataset = dataset[dataset[filter_key].isin(filter_value) if isinstance(filter_value, list) else dataset[filter_key] == filter_value]
        
        metric_column = config.get('metric_column')
        aggregation = config.get('aggregation', 'sum')
        
        if metric_column and metric_column in dataset.columns:
            if aggregation == 'sum':
                value = dataset[metric_column].sum()
            elif aggregation == 'mean':
                value = dataset[metric_column].mean()
            elif aggregation == 'count':
                value = dataset[metric_column].count()
            elif aggregation == 'max':
                value = dataset[metric_column].max()
            elif aggregation == 'min':
                value = dataset[metric_column].min()
            else:
                value = dataset[metric_column].sum()
        else:
            value = 0
        
        return {
            'id': component['id'],
            'type': component_type,
            'position': component['position'],
            'data': {
                'value': value,
                'title': config.get('title', 'Metric'),
                'format': config.get('format', 'number')
            },
            'config': config
        }
    
    elif component_type == 'data_table':
        # Create data table
        dataset = datasets[dataset_id]['data'].copy()
        
        # Apply filters
        if filters:
            for filter_key, filter_value in filters.items():
                if filter_key in dataset.columns:
                    dataset = dataset[dataset[filter_key].isin(filter_value) if isinstance(filter_value, list) else dataset[filter_key] == filter_value]
        
        # Select columns
        columns = config.get('columns', dataset.columns.tolist())
        if columns:
            dataset = dataset[columns]
        
        # Sort
        sort_by = config.get('sort_by')
        sort_order = config.get('sort_order', 'asc')
        if sort_by and sort_by in dataset.columns:
            dataset = dataset.sort_values(sort_by, ascending=(sort_order == 'asc'))
        
        # Limit
        limit = config.get('limit', 100)
        dataset = dataset.head(limit)
        
        return {
            'id': component['id'],
            'type': component_type,
            'position': component['position'],
            'data': {
                'columns': dataset.columns.tolist(),
                'rows': dataset.to_dict('records')
            },
            'config': config
        }
    
    else:
        return {
            'id': component['id'],
            'type': component_type,
            'position': component['position'],
            'error': f'Unknown component type: {component_type}',
            'config': config
        }

def create_chart_data(config):
    """Helper function to create chart data (extracted from visualization.py logic)"""
    dataset_id = config.get('dataset_id')
    chart_type = config.get('chart_type', 'scatter')
    
    if dataset_id not in datasets:
        raise ValueError('Dataset not found')
    
    df = datasets[dataset_id]['data'].copy()
    
    # Apply filters
    filters = config.get('filters', [])
    for filter_item in filters:
        column = filter_item.get('column')
        operator = filter_item.get('operator', '==')
        value = filter_item.get('value')
        
        if column in df.columns:
            if operator == '==':
                df = df[df[column] == value]
            elif operator == '!=':
                df = df[df[column] != value]
            elif operator == '>':
                df = df[df[column] > value]
            elif operator == '<':
                df = df[df[column] < value]
    
    # Extract chart parameters
    x_column = config.get('x_column')
    y_column = config.get('y_column')
    color_column = config.get('color_column')
    title = config.get('title', f'{chart_type.title()} Chart')
    
    # Import plotly here to avoid circular imports
    import plotly.express as px
    import json
    
    # Create the chart based on type
    fig = None
    
    if chart_type == 'scatter':
        fig = px.scatter(df, x=x_column, y=y_column, color=color_column, title=title)
    elif chart_type == 'line':
        fig = px.line(df, x=x_column, y=y_column, color=color_column, title=title)
    elif chart_type == 'bar':
        fig = px.bar(df, x=x_column, y=y_column, color=color_column, title=title)
    elif chart_type == 'histogram':
        fig = px.histogram(df, x=x_column, color=color_column, title=title)
    elif chart_type == 'box':
        fig = px.box(df, x=x_column, y=y_column, color=color_column, title=title)
    elif chart_type == 'pie':
        if x_column:
            pie_data = df[x_column].value_counts()
            fig = px.pie(values=pie_data.values, names=pie_data.index, title=title)
    
    if fig is None:
        raise ValueError(f'Unsupported chart type: {chart_type}')
    
    return json.loads(fig.to_json())

@dashboard_bp.route('/components/types', methods=['GET'])
def get_component_types():
    """Get available dashboard component types"""
    component_types = [
        {
            'type': 'metric_card',
            'name': 'Metric Card',
            'description': 'Display a single key metric',
            'category': 'Metrics',
            'icon': 'card'
        },
        {
            'type': 'line_chart',
            'name': 'Line Chart',
            'description': 'Show trends over time',
            'category': 'Charts',
            'icon': 'line-chart'
        },
        {
            'type': 'bar_chart',
            'name': 'Bar Chart',
            'description': 'Compare values across categories',
            'category': 'Charts',
            'icon': 'bar-chart'
        },
        {
            'type': 'pie_chart',
            'name': 'Pie Chart',
            'description': 'Show proportions and percentages',
            'category': 'Charts',
            'icon': 'pie-chart'
        },
        {
            'type': 'scatter_chart',
            'name': 'Scatter Plot',
            'description': 'Explore relationships between variables',
            'category': 'Charts',
            'icon': 'scatter-chart'
        },
        {
            'type': 'data_table',
            'name': 'Data Table',
            'description': 'Display raw data in tabular format',
            'category': 'Tables',
            'icon': 'table'
        },
        {
            'type': 'filter_panel',
            'name': 'Filter Panel',
            'description': 'Interactive filters for dashboard',
            'category': 'Controls',
            'icon': 'filter'
        },
        {
            'type': 'text_widget',
            'name': 'Text Widget',
            'description': 'Add text, titles, and descriptions',
            'category': 'Content',
            'icon': 'text'
        }
    ]
    
    return jsonify(component_types)

