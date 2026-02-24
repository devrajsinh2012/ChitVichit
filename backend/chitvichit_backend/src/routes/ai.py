from flask import Blueprint, jsonify, request
import re
import pandas as pd
from src.routes.data import datasets

ai_bp = Blueprint('ai', __name__)

# Simple NLP patterns for chart type detection
CHART_PATTERNS = {
    'scatter': ['scatter', 'plot', 'relationship', 'correlation'],
    'line': ['line', 'trend', 'time', 'over time', 'timeline'],
    'bar': ['bar', 'compare', 'comparison', 'by category', 'count'],
    'histogram': ['histogram', 'distribution', 'frequency'],
    'pie': ['pie', 'proportion', 'percentage', 'share'],
    'box': ['box', 'outlier', 'quartile', 'median']
}

# Common aggregation patterns
AGGREGATION_PATTERNS = {
    'sum': ['total', 'sum', 'add up'],
    'mean': ['average', 'mean'],
    'count': ['count', 'number of', 'how many'],
    'max': ['maximum', 'max', 'highest'],
    'min': ['minimum', 'min', 'lowest']
}

def extract_columns_from_query(query, available_columns):
    """Extract column names mentioned in the natural language query"""
    mentioned_columns = []
    query_lower = query.lower()
    
    for column in available_columns:
        column_lower = column.lower()
        # Check if column name is mentioned directly or as part of a word
        if column_lower in query_lower:
            mentioned_columns.append(column)
    
    return mentioned_columns

def detect_chart_type(query):
    """Detect chart type from natural language query"""
    query_lower = query.lower()
    
    for chart_type, patterns in CHART_PATTERNS.items():
        for pattern in patterns:
            if pattern in query_lower:
                return chart_type
    
    # Default fallback
    return 'bar'

def detect_aggregation(query):
    """Detect aggregation type from natural language query"""
    query_lower = query.lower()
    
    for agg_type, patterns in AGGREGATION_PATTERNS.items():
        for pattern in patterns:
            if pattern in query_lower:
                return agg_type
    
    return None

def parse_natural_language_query(query, dataset_id):
    """Parse natural language query and convert to chart configuration"""
    if dataset_id not in datasets:
        return None
    
    dataset = datasets[dataset_id]
    available_columns = dataset['columns']
    
    # Extract mentioned columns
    mentioned_columns = extract_columns_from_query(query, available_columns)
    
    # Detect chart type
    chart_type = detect_chart_type(query)
    
    # Detect aggregation
    aggregation = detect_aggregation(query)
    
    # Simple heuristics for x and y columns
    x_column = None
    y_column = None
    color_column = None
    
    if mentioned_columns:
        if len(mentioned_columns) >= 1:
            x_column = mentioned_columns[0]
        if len(mentioned_columns) >= 2:
            y_column = mentioned_columns[1]
        if len(mentioned_columns) >= 3:
            color_column = mentioned_columns[2]
    
    # For certain chart types, adjust the logic
    if chart_type == 'pie':
        # Pie charts typically need only one categorical column
        if mentioned_columns:
            x_column = mentioned_columns[0]
        y_column = None
    elif chart_type == 'histogram':
        # Histograms typically need only one numerical column
        if mentioned_columns:
            x_column = mentioned_columns[0]
        y_column = None
    
    return {
        'dataset_id': dataset_id,
        'chart_type': chart_type,
        'x_column': x_column,
        'y_column': y_column,
        'color_column': color_column,
        'aggregation': aggregation,
        'title': f'{chart_type.title()} Chart',
        'mentioned_columns': mentioned_columns
    }

@ai_bp.route('/natural-language-query', methods=['POST'])
def process_natural_language_query():
    """Process natural language query and return chart configuration"""
    try:
        data = request.json
        query = data.get('query', '')
        dataset_id = data.get('dataset_id')
        
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        
        if dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        # Parse the query
        config = parse_natural_language_query(query, dataset_id)
        
        if not config:
            return jsonify({'error': 'Could not parse the query'}), 400
        
        return jsonify({
            'config': config,
            'interpretation': {
                'query': query,
                'detected_chart_type': config['chart_type'],
                'detected_columns': config['mentioned_columns'],
                'suggested_x': config['x_column'],
                'suggested_y': config['y_column'],
                'suggested_color': config['color_column']
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/suggest-visualizations', methods=['POST'])
def suggest_visualizations():
    """Suggest appropriate visualizations based on data types"""
    try:
        data = request.json
        dataset_id = data.get('dataset_id')
        
        if dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        dataset = datasets[dataset_id]
        df = dataset['data']
        dtypes = dataset['dtypes']
        
        suggestions = []
        
        # Analyze data types and suggest appropriate visualizations
        numeric_columns = [col for col, dtype in dtypes.items() if 'int' in dtype or 'float' in dtype]
        categorical_columns = [col for col, dtype in dtypes.items() if 'object' in dtype or 'category' in dtype]
        
        # Suggest scatter plots for numeric vs numeric
        if len(numeric_columns) >= 2:
            suggestions.append({
                'chart_type': 'scatter',
                'x_column': numeric_columns[0],
                'y_column': numeric_columns[1],
                'title': f'{numeric_columns[1]} vs {numeric_columns[0]}',
                'reason': 'Good for exploring relationships between two numeric variables'
            })
        
        # Suggest bar charts for categorical vs numeric
        if len(categorical_columns) >= 1 and len(numeric_columns) >= 1:
            suggestions.append({
                'chart_type': 'bar',
                'x_column': categorical_columns[0],
                'y_column': numeric_columns[0],
                'title': f'{numeric_columns[0]} by {categorical_columns[0]}',
                'reason': 'Good for comparing numeric values across categories'
            })
        
        # Suggest histograms for numeric distributions
        if len(numeric_columns) >= 1:
            suggestions.append({
                'chart_type': 'histogram',
                'x_column': numeric_columns[0],
                'title': f'Distribution of {numeric_columns[0]}',
                'reason': 'Good for understanding the distribution of a numeric variable'
            })
        
        # Suggest pie charts for categorical data
        if len(categorical_columns) >= 1:
            suggestions.append({
                'chart_type': 'pie',
                'x_column': categorical_columns[0],
                'title': f'Distribution of {categorical_columns[0]}',
                'reason': 'Good for showing proportions of categories'
            })
        
        return jsonify({
            'suggestions': suggestions,
            'data_summary': {
                'numeric_columns': numeric_columns,
                'categorical_columns': categorical_columns,
                'total_rows': len(df),
                'total_columns': len(df.columns)
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/data-insights', methods=['POST'])
def generate_data_insights():
    """Generate basic insights about the dataset"""
    try:
        data = request.json
        dataset_id = data.get('dataset_id')
        
        if dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        dataset = datasets[dataset_id]
        df = dataset['data']
        
        insights = []
        
        # Basic statistics for numeric columns
        numeric_columns = df.select_dtypes(include=['number']).columns
        for col in numeric_columns:
            mean_val = df[col].mean()
            median_val = df[col].median()
            std_val = df[col].std()
            
            insights.append({
                'type': 'statistic',
                'column': col,
                'insight': f'{col} has a mean of {mean_val:.2f}, median of {median_val:.2f}, and standard deviation of {std_val:.2f}'
            })
            
            # Check for outliers (simple method)
            q1 = df[col].quantile(0.25)
            q3 = df[col].quantile(0.75)
            iqr = q3 - q1
            outliers = df[(df[col] < q1 - 1.5 * iqr) | (df[col] > q3 + 1.5 * iqr)]
            
            if len(outliers) > 0:
                insights.append({
                    'type': 'outlier',
                    'column': col,
                    'insight': f'{col} has {len(outliers)} potential outliers ({len(outliers)/len(df)*100:.1f}% of data)'
                })
        
        # Category analysis
        categorical_columns = df.select_dtypes(include=['object']).columns
        for col in categorical_columns:
            unique_count = df[col].nunique()
            most_common = df[col].value_counts().index[0]
            most_common_count = df[col].value_counts().iloc[0]
            
            insights.append({
                'type': 'category',
                'column': col,
                'insight': f'{col} has {unique_count} unique values. Most common: "{most_common}" ({most_common_count} occurrences)'
            })
        
        # Missing data analysis
        missing_data = df.isnull().sum()
        for col in missing_data[missing_data > 0].index:
            missing_count = missing_data[col]
            missing_percent = (missing_count / len(df)) * 100
            insights.append({
                'type': 'missing',
                'column': col,
                'insight': f'{col} has {missing_count} missing values ({missing_percent:.1f}% of data)'
            })
        
        return jsonify({
            'insights': insights,
            'summary': {
                'total_rows': len(df),
                'total_columns': len(df.columns),
                'numeric_columns': len(numeric_columns),
                'categorical_columns': len(categorical_columns),
                'missing_values': df.isnull().sum().sum()
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

