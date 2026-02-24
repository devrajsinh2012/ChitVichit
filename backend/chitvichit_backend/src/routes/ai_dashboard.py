from flask import Blueprint, jsonify, request
import re
import uuid
from datetime import datetime
from src.routes.data import datasets
from src.routes.dashboard import dashboards

ai_dashboard_bp = Blueprint('ai_dashboard', __name__)

# Dashboard generation patterns and templates
DASHBOARD_PATTERNS = {
    'sales': {
        'keywords': ['sales', 'revenue', 'selling', 'purchase', 'transaction', 'order'],
        'components': [
            {
                'type': 'metric_card',
                'title': 'Total Sales',
                'metric_column': 'sales',
                'aggregation': 'sum',
                'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'line_chart',
                'title': 'Sales Trend',
                'x_column': 'date',
                'y_column': 'sales',
                'position': {'x': 3, 'y': 0, 'w': 6, 'h': 4}
            },
            {
                'type': 'bar_chart',
                'title': 'Sales by Category',
                'x_column': 'category',
                'y_column': 'sales',
                'position': {'x': 9, 'y': 0, 'w': 3, 'h': 4}
            }
        ]
    },
    'marketing': {
        'keywords': ['marketing', 'campaign', 'conversion', 'click', 'impression', 'ctr', 'roi'],
        'components': [
            {
                'type': 'metric_card',
                'title': 'Conversion Rate',
                'metric_column': 'conversion_rate',
                'aggregation': 'mean',
                'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'bar_chart',
                'title': 'Campaign Performance',
                'x_column': 'campaign',
                'y_column': 'clicks',
                'position': {'x': 3, 'y': 0, 'w': 6, 'h': 4}
            }
        ]
    },
    'financial': {
        'keywords': ['financial', 'finance', 'profit', 'expense', 'cost', 'budget', 'revenue'],
        'components': [
            {
                'type': 'metric_card',
                'title': 'Total Revenue',
                'metric_column': 'revenue',
                'aggregation': 'sum',
                'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'metric_card',
                'title': 'Total Expenses',
                'metric_column': 'expenses',
                'aggregation': 'sum',
                'position': {'x': 3, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'line_chart',
                'title': 'Financial Trend',
                'x_column': 'month',
                'y_column': 'revenue',
                'position': {'x': 0, 'y': 2, 'w': 8, 'h': 4}
            }
        ]
    },
    'operations': {
        'keywords': ['operations', 'operational', 'performance', 'efficiency', 'productivity'],
        'components': [
            {
                'type': 'metric_card',
                'title': 'Total Orders',
                'metric_column': 'orders',
                'aggregation': 'count',
                'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'bar_chart',
                'title': 'Performance by Department',
                'x_column': 'department',
                'y_column': 'performance',
                'position': {'x': 3, 'y': 0, 'w': 6, 'h': 4}
            }
        ]
    },
    'customer': {
        'keywords': ['customer', 'client', 'user', 'demographic', 'segment'],
        'components': [
            {
                'type': 'metric_card',
                'title': 'Total Customers',
                'metric_column': 'customer_id',
                'aggregation': 'count',
                'position': {'x': 0, 'y': 0, 'w': 3, 'h': 2}
            },
            {
                'type': 'pie_chart',
                'title': 'Customer Segments',
                'x_column': 'segment',
                'position': {'x': 3, 'y': 0, 'w': 4, 'h': 4}
            },
            {
                'type': 'bar_chart',
                'title': 'Customers by Region',
                'x_column': 'region',
                'y_column': 'customer_count',
                'position': {'x': 7, 'y': 0, 'w': 5, 'h': 4}
            }
        ]
    }
}

def detect_dashboard_type(prompt, available_columns):
    """Detect the type of dashboard based on the prompt and available columns"""
    prompt_lower = prompt.lower()
    
    # Score each dashboard type
    scores = {}
    for dashboard_type, config in DASHBOARD_PATTERNS.items():
        score = 0
        
        # Check for keywords in prompt
        for keyword in config['keywords']:
            if keyword in prompt_lower:
                score += 2
        
        # Check for relevant columns in dataset
        for component in config['components']:
            metric_col = component.get('metric_column', '')
            x_col = component.get('x_column', '')
            y_col = component.get('y_column', '')
            
            if metric_col and any(metric_col in col.lower() for col in available_columns):
                score += 1
            if x_col and any(x_col in col.lower() for col in available_columns):
                score += 1
            if y_col and any(y_col in col.lower() for col in available_columns):
                score += 1
        
        scores[dashboard_type] = score
    
    # Return the highest scoring type
    if scores:
        return max(scores, key=scores.get)
    return 'general'

def map_columns_to_component(component, available_columns):
    """Map component configuration to actual available columns"""
    mapped_component = component.copy()
    
    # Map metric column
    if 'metric_column' in component:
        target_col = component['metric_column']
        mapped_col = find_best_column_match(target_col, available_columns)
        if mapped_col:
            mapped_component['metric_column'] = mapped_col
    
    # Map x column
    if 'x_column' in component:
        target_col = component['x_column']
        mapped_col = find_best_column_match(target_col, available_columns)
        if mapped_col:
            mapped_component['x_column'] = mapped_col
    
    # Map y column
    if 'y_column' in component:
        target_col = component['y_column']
        mapped_col = find_best_column_match(target_col, available_columns)
        if mapped_col:
            mapped_component['y_column'] = mapped_col
    
    return mapped_component

def find_best_column_match(target_column, available_columns):
    """Find the best matching column from available columns"""
    target_lower = target_column.lower()
    
    # Exact match
    for col in available_columns:
        if col.lower() == target_lower:
            return col
    
    # Partial match
    for col in available_columns:
        if target_lower in col.lower() or col.lower() in target_lower:
            return col
    
    # Semantic matching for common patterns
    semantic_mappings = {
        'date': ['date', 'time', 'timestamp', 'created_at', 'updated_at', 'day', 'month', 'year'],
        'sales': ['sales', 'revenue', 'amount', 'total', 'price', 'value'],
        'category': ['category', 'type', 'class', 'group', 'segment'],
        'region': ['region', 'location', 'area', 'state', 'country', 'city'],
        'customer': ['customer', 'client', 'user', 'buyer'],
        'product': ['product', 'item', 'sku', 'name'],
        'quantity': ['quantity', 'qty', 'count', 'number', 'amount'],
        'profit': ['profit', 'margin', 'earnings'],
        'cost': ['cost', 'expense', 'spend'],
        'campaign': ['campaign', 'ad', 'promotion'],
        'clicks': ['clicks', 'visits', 'views'],
        'conversion': ['conversion', 'convert', 'rate']
    }
    
    if target_lower in semantic_mappings:
        for pattern in semantic_mappings[target_lower]:
            for col in available_columns:
                if pattern in col.lower():
                    return col
    
    return None

def generate_dashboard_from_prompt(prompt, dataset_id):
    """Generate a complete dashboard based on natural language prompt"""
    if dataset_id not in datasets:
        raise ValueError('Dataset not found')
    
    dataset = datasets[dataset_id]
    available_columns = dataset['columns']
    
    # Detect dashboard type
    dashboard_type = detect_dashboard_type(prompt, available_columns)
    
    # Get base components for the detected type
    if dashboard_type in DASHBOARD_PATTERNS:
        base_components = DASHBOARD_PATTERNS[dashboard_type]['components']
    else:
        # Generate generic dashboard
        base_components = generate_generic_components(available_columns)
    
    # Map components to actual columns
    mapped_components = []
    for component in base_components:
        mapped_component = map_columns_to_component(component, available_columns)
        
        # Only include component if we found valid column mappings
        if validate_component_mapping(mapped_component, available_columns):
            mapped_components.append(mapped_component)
    
    # Add data table as default last component
    if mapped_components:
        table_component = {
            'type': 'data_table',
            'title': 'Data Table',
            'columns': available_columns[:6],  # First 6 columns
            'position': {'x': 0, 'y': 6, 'w': 12, 'h': 2}
        }
        mapped_components.append(table_component)
    
    return {
        'detected_type': dashboard_type,
        'components': mapped_components,
        'layout': {
            'grid_cols': 12,
            'grid_rows': 8,
            'components': [
                {
                    'id': f'component_{i}',
                    'type': comp['type'],
                    'position': comp['position'],
                    'config': {k: v for k, v in comp.items() if k not in ['type', 'position']}
                }
                for i, comp in enumerate(mapped_components)
            ]
        }
    }

def generate_generic_components(available_columns):
    """Generate generic dashboard components based on available columns"""
    components = []
    
    # Find numeric columns for metrics
    numeric_columns = []
    categorical_columns = []
    date_columns = []
    
    # Simple heuristic to categorize columns
    for col in available_columns:
        col_lower = col.lower()
        if any(word in col_lower for word in ['date', 'time', 'created', 'updated']):
            date_columns.append(col)
        elif any(word in col_lower for word in ['id', 'name', 'category', 'type', 'region', 'status']):
            categorical_columns.append(col)
        else:
            numeric_columns.append(col)
    
    # Add metric cards for numeric columns
    for i, col in enumerate(numeric_columns[:3]):  # Max 3 metric cards
        components.append({
            'type': 'metric_card',
            'title': f'Total {col.title()}',
            'metric_column': col,
            'aggregation': 'sum',
            'position': {'x': i * 3, 'y': 0, 'w': 3, 'h': 2}
        })
    
    # Add charts if we have both categorical and numeric columns
    if categorical_columns and numeric_columns:
        # Bar chart
        components.append({
            'type': 'bar_chart',
            'title': f'{numeric_columns[0].title()} by {categorical_columns[0].title()}',
            'x_column': categorical_columns[0],
            'y_column': numeric_columns[0],
            'position': {'x': 0, 'y': 2, 'w': 6, 'h': 4}
        })
        
        # Pie chart if we have another categorical column
        if len(categorical_columns) > 1:
            components.append({
                'type': 'pie_chart',
                'title': f'Distribution by {categorical_columns[1].title()}',
                'x_column': categorical_columns[1],
                'position': {'x': 6, 'y': 2, 'w': 6, 'h': 4}
            })
    
    # Add line chart if we have date column
    if date_columns and numeric_columns:
        components.append({
            'type': 'line_chart',
            'title': f'{numeric_columns[0].title()} Trend Over Time',
            'x_column': date_columns[0],
            'y_column': numeric_columns[0],
            'position': {'x': 0, 'y': 6, 'w': 12, 'h': 4}
        })
    
    return components

def validate_component_mapping(component, available_columns):
    """Validate that a component has valid column mappings"""
    required_fields = {
        'metric_card': ['metric_column'],
        'line_chart': ['x_column', 'y_column'],
        'bar_chart': ['x_column', 'y_column'],
        'pie_chart': ['x_column'],
        'scatter_chart': ['x_column', 'y_column'],
        'data_table': ['columns']
    }
    
    component_type = component.get('type')
    if component_type not in required_fields:
        return True  # Unknown types are allowed
    
    for field in required_fields[component_type]:
        if field == 'columns':
            # For data table, just check if we have any columns
            continue
        
        value = component.get(field)
        if not value or value not in available_columns:
            return False
    
    return True

@ai_dashboard_bp.route('/generate', methods=['POST'])
def generate_dashboard():
    """Generate a dashboard from natural language prompt"""
    try:
        data = request.json
        prompt = data.get('prompt', '')
        dataset_id = data.get('dataset_id')
        
        if not prompt:
            return jsonify({'error': 'Prompt is required'}), 400
        
        if not dataset_id or dataset_id not in datasets:
            return jsonify({'error': 'Valid dataset_id is required'}), 400
        
        # Generate dashboard configuration
        dashboard_config = generate_dashboard_from_prompt(prompt, dataset_id)
        
        # Create the dashboard
        dashboard_id = str(uuid.uuid4())
        dashboard = {
            'id': dashboard_id,
            'name': f'AI Generated Dashboard - {prompt[:50]}...' if len(prompt) > 50 else f'AI Generated Dashboard - {prompt}',
            'description': f'Generated from prompt: "{prompt}"',
            'dataset_id': dataset_id,
            'layout': dashboard_config['layout'],
            'filters': [],
            'ai_generated': True,
            'prompt': prompt,
            'detected_type': dashboard_config['detected_type'],
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        dashboards[dashboard_id] = dashboard
        
        return jsonify({
            'dashboard': dashboard,
            'generation_info': {
                'detected_type': dashboard_config['detected_type'],
                'components_generated': len(dashboard_config['components']),
                'prompt': prompt
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_dashboard_bp.route('/suggest-improvements', methods=['POST'])
def suggest_dashboard_improvements():
    """Suggest improvements for an existing dashboard"""
    try:
        data = request.json
        dashboard_id = data.get('dashboard_id')
        
        if not dashboard_id or dashboard_id not in dashboards:
            return jsonify({'error': 'Valid dashboard_id is required'}), 400
        
        dashboard = dashboards[dashboard_id]
        dataset_id = dashboard.get('dataset_id')
        
        if not dataset_id or dataset_id not in datasets:
            return jsonify({'error': 'Dashboard dataset not found'}), 400
        
        dataset = datasets[dataset_id]
        available_columns = dataset['columns']
        current_components = dashboard['layout']['components']
        
        suggestions = []
        
        # Analyze current dashboard and suggest improvements
        component_types = [comp['type'] for comp in current_components]
        
        # Suggest missing component types
        if 'metric_card' not in component_types:
            numeric_cols = [col for col in available_columns if any(word in col.lower() for word in ['sales', 'revenue', 'amount', 'total', 'count'])]
            if numeric_cols:
                suggestions.append({
                    'type': 'add_component',
                    'component_type': 'metric_card',
                    'reason': 'Add key metric cards to highlight important KPIs',
                    'suggested_config': {
                        'type': 'metric_card',
                        'title': f'Total {numeric_cols[0].title()}',
                        'metric_column': numeric_cols[0],
                        'aggregation': 'sum'
                    }
                })
        
        if 'data_table' not in component_types:
            suggestions.append({
                'type': 'add_component',
                'component_type': 'data_table',
                'reason': 'Add a data table to show detailed records',
                'suggested_config': {
                    'type': 'data_table',
                    'title': 'Detailed Data',
                    'columns': available_columns[:6]
                }
            })
        
        # Suggest filters
        categorical_cols = [col for col in available_columns if any(word in col.lower() for word in ['category', 'region', 'type', 'status'])]
        if categorical_cols and not dashboard.get('filters'):
            suggestions.append({
                'type': 'add_filter',
                'reason': 'Add interactive filters to enable data exploration',
                'suggested_filters': [
                    {
                        'type': 'multi_select',
                        'column': categorical_cols[0],
                        'label': categorical_cols[0].title()
                    }
                ]
            })
        
        # Suggest layout improvements
        if len(current_components) > 4:
            suggestions.append({
                'type': 'layout_optimization',
                'reason': 'Consider organizing components into tabs or sections for better readability',
                'suggestion': 'Group related components together and use consistent sizing'
            })
        
        return jsonify({
            'suggestions': suggestions,
            'dashboard_analysis': {
                'total_components': len(current_components),
                'component_types': component_types,
                'has_filters': bool(dashboard.get('filters')),
                'available_columns': len(available_columns)
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_dashboard_bp.route('/explain', methods=['POST'])
def explain_dashboard():
    """Explain what a dashboard shows and provide insights"""
    try:
        data = request.json
        dashboard_id = data.get('dashboard_id')
        
        if not dashboard_id or dashboard_id not in dashboards:
            return jsonify({'error': 'Valid dashboard_id is required'}), 400
        
        dashboard = dashboards[dashboard_id]
        components = dashboard['layout']['components']
        
        explanation = {
            'overview': f"This dashboard contains {len(components)} components that visualize your data.",
            'components': [],
            'insights': []
        }
        
        for component in components:
            comp_type = component['type']
            config = component.get('config', {})
            
            if comp_type == 'metric_card':
                explanation['components'].append({
                    'type': comp_type,
                    'description': f"Shows {config.get('title', 'a key metric')} calculated as {config.get('aggregation', 'sum')} of {config.get('metric_column', 'data')}"
                })
            elif comp_type in ['line_chart', 'bar_chart', 'scatter_chart']:
                explanation['components'].append({
                    'type': comp_type,
                    'description': f"Displays {config.get('title', 'a chart')} showing relationship between {config.get('x_column', 'X')} and {config.get('y_column', 'Y')}"
                })
            elif comp_type == 'pie_chart':
                explanation['components'].append({
                    'type': comp_type,
                    'description': f"Shows distribution of {config.get('x_column', 'categories')} as proportions"
                })
            elif comp_type == 'data_table':
                explanation['components'].append({
                    'type': comp_type,
                    'description': f"Displays detailed data records with columns: {', '.join(config.get('columns', [])[:3])}..."
                })
        
        # Generate insights
        if len(components) > 3:
            explanation['insights'].append("This is a comprehensive dashboard with multiple views of your data")
        
        if any(comp['type'] == 'metric_card' for comp in components):
            explanation['insights'].append("Key metrics are highlighted for quick overview")
        
        if any(comp['type'] in ['line_chart', 'bar_chart'] for comp in components):
            explanation['insights'].append("Charts help identify trends and patterns in your data")
        
        return jsonify(explanation)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

