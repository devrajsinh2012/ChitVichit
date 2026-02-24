from flask import Blueprint, jsonify, request
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
import json
from src.routes.data import datasets

viz_bp = Blueprint('visualization', __name__)

@viz_bp.route('/chart', methods=['POST'])
def create_chart():
    """Create a chart based on the provided configuration"""
    try:
        config = request.json
        dataset_id = config.get('dataset_id')
        chart_type = config.get('chart_type', 'scatter')
        
        if dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        df = datasets[dataset_id]['data'].copy()
        
        # Apply any filters from the config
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
        
        # Create the chart based on type
        fig = None
        
        if chart_type == 'scatter':
            fig = px.scatter(
                df, 
                x=x_column, 
                y=y_column, 
                color=color_column,
                title=title
            )
        elif chart_type == 'line':
            fig = px.line(
                df, 
                x=x_column, 
                y=y_column, 
                color=color_column,
                title=title
            )
        elif chart_type == 'bar':
            fig = px.bar(
                df, 
                x=x_column, 
                y=y_column, 
                color=color_column,
                title=title
            )
        elif chart_type == 'histogram':
            fig = px.histogram(
                df, 
                x=x_column, 
                color=color_column,
                title=title
            )
        elif chart_type == 'box':
            fig = px.box(
                df, 
                x=x_column, 
                y=y_column, 
                color=color_column,
                title=title
            )
        elif chart_type == 'pie':
            # For pie charts, we need to aggregate data
            if x_column:
                pie_data = df[x_column].value_counts()
                fig = px.pie(
                    values=pie_data.values,
                    names=pie_data.index,
                    title=title
                )
        else:
            return jsonify({'error': f'Unsupported chart type: {chart_type}'}), 400
        
        if fig is None:
            return jsonify({'error': 'Failed to create chart'}), 500
        
        # Convert to JSON for frontend
        chart_json = fig.to_json()
        
        return jsonify({
            'chart': json.loads(chart_json),
            'config': config
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@viz_bp.route('/chart-types', methods=['GET'])
def get_chart_types():
    """Get available chart types"""
    chart_types = [
        {'value': 'scatter', 'label': 'Scatter Plot'},
        {'value': 'line', 'label': 'Line Chart'},
        {'value': 'bar', 'label': 'Bar Chart'},
        {'value': 'histogram', 'label': 'Histogram'},
        {'value': 'box', 'label': 'Box Plot'},
        {'value': 'pie', 'label': 'Pie Chart'}
    ]
    return jsonify(chart_types)

@viz_bp.route('/dashboard', methods=['POST'])
def create_dashboard():
    """Create a dashboard with multiple charts"""
    try:
        config = request.json
        charts = config.get('charts', [])
        dashboard_title = config.get('title', 'Dashboard')
        
        dashboard_charts = []
        
        for chart_config in charts:
            # Create each chart
            dataset_id = chart_config.get('dataset_id')
            if dataset_id not in datasets:
                continue
                
            df = datasets[dataset_id]['data'].copy()
            chart_type = chart_config.get('chart_type', 'scatter')
            x_column = chart_config.get('x_column')
            y_column = chart_config.get('y_column')
            color_column = chart_config.get('color_column')
            title = chart_config.get('title', f'{chart_type.title()} Chart')
            
            fig = None
            
            if chart_type == 'scatter':
                fig = px.scatter(df, x=x_column, y=y_column, color=color_column, title=title)
            elif chart_type == 'line':
                fig = px.line(df, x=x_column, y=y_column, color=color_column, title=title)
            elif chart_type == 'bar':
                fig = px.bar(df, x=x_column, y=y_column, color=color_column, title=title)
            elif chart_type == 'histogram':
                fig = px.histogram(df, x=x_column, color=color_column, title=title)
            elif chart_type == 'pie':
                if x_column:
                    pie_data = df[x_column].value_counts()
                    fig = px.pie(values=pie_data.values, names=pie_data.index, title=title)
            
            if fig:
                dashboard_charts.append({
                    'chart': json.loads(fig.to_json()),
                    'config': chart_config
                })
        
        return jsonify({
            'title': dashboard_title,
            'charts': dashboard_charts
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

