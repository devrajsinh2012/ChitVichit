from flask import Blueprint, jsonify, request
import pandas as pd
import json
import io
import base64
from werkzeug.utils import secure_filename
import os

data_bp = Blueprint('data', __name__)

# In-memory storage for uploaded datasets (for demo purposes)
datasets = {}

@data_bp.route('/upload', methods=['POST'])
def upload_data():
    """Upload and process CSV/Excel files"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        filename = secure_filename(file.filename)
        
        # Read file based on extension
        if filename.endswith('.csv'):
            df = pd.read_csv(file)
        elif filename.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(file)
        else:
            return jsonify({'error': 'Unsupported file format. Please use CSV or Excel files.'}), 400
        
        # Store dataset in memory with a unique ID
        dataset_id = len(datasets) + 1
        datasets[dataset_id] = {
            'name': filename,
            'data': df,
            'columns': df.columns.tolist(),
            'shape': df.shape,
            'dtypes': df.dtypes.astype(str).to_dict()
        }
        
        return jsonify({
            'dataset_id': dataset_id,
            'name': filename,
            'columns': df.columns.tolist(),
            'shape': df.shape,
            'preview': df.head().to_dict('records')
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@data_bp.route('/datasets', methods=['GET'])
def get_datasets():
    """Get list of all uploaded datasets"""
    dataset_list = []
    for dataset_id, dataset in datasets.items():
        dataset_list.append({
            'id': dataset_id,
            'name': dataset['name'],
            'columns': dataset['columns'],
            'shape': dataset['shape']
        })
    return jsonify(dataset_list)

@data_bp.route('/datasets/<int:dataset_id>', methods=['GET'])
def get_dataset(dataset_id):
    """Get specific dataset details"""
    if dataset_id not in datasets:
        return jsonify({'error': 'Dataset not found'}), 404
    
    dataset = datasets[dataset_id]
    return jsonify({
        'id': dataset_id,
        'name': dataset['name'],
        'columns': dataset['columns'],
        'shape': dataset['shape'],
        'dtypes': dataset['dtypes'],
        'preview': dataset['data'].head(10).to_dict('records')
    })

@data_bp.route('/datasets/<int:dataset_id>/data', methods=['POST'])
def query_data():
    """Query data with filters and aggregations"""
    try:
        dataset_id = int(request.view_args['dataset_id'])
        if dataset_id not in datasets:
            return jsonify({'error': 'Dataset not found'}), 404
        
        df = datasets[dataset_id]['data'].copy()
        query_params = request.json or {}
        
        # Apply filters
        filters = query_params.get('filters', [])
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
                elif operator == '>=':
                    df = df[df[column] >= value]
                elif operator == '<=':
                    df = df[df[column] <= value]
        
        # Apply grouping and aggregation
        group_by = query_params.get('group_by')
        aggregations = query_params.get('aggregations', {})
        
        if group_by and group_by in df.columns:
            if aggregations:
                df = df.groupby(group_by).agg(aggregations).reset_index()
            else:
                df = df.groupby(group_by).size().reset_index(name='count')
        
        # Limit results
        limit = query_params.get('limit', 1000)
        df = df.head(limit)
        
        return jsonify({
            'data': df.to_dict('records'),
            'columns': df.columns.tolist(),
            'shape': df.shape
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

