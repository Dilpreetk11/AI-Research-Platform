import pandas as pd
import json
import logging

logger = logging.getLogger(__name__)

class AnalysisService:
    def analyze_file(self, file_path: str):
        try:
            if file_path.endswith('.csv'):
                df = pd.read_csv(file_path)
            elif file_path.endswith('.xlsx'):
                df = pd.read_excel(file_path)
            else:
                return {"error": "Unsupported file format"}
            
            summary = {
                "rows": len(df),
                "columns": list(df.columns),
                "dtypes": df.dtypes.astype(str).to_dict(),
                "missing_values": df.isnull().sum().to_dict(),
                "head": df.head(5).to_dict(orient='records'),
                "description": df.describe().to_dict()
            }
            
            # Sanitization for JSON serialization (handle NaN and numpy types)
            import numpy as np
            def sanitize(obj):
                if isinstance(obj, (np.integer, np.int64)):
                    return int(obj)
                if isinstance(obj, (np.floating, float)):
                    if np.isnan(obj) or np.isinf(obj):
                        return None
                    return float(obj)
                if isinstance(obj, np.ndarray):
                    return sanitize(obj.tolist())
                if isinstance(obj, dict):
                    return {k: sanitize(v) for k, v in obj.items()}
                if isinstance(obj, list):
                    return [sanitize(v) for v in obj]
                return obj
                
            return sanitize(summary)
        except Exception as e:
            logger.error(f"Error analyzing file: {str(e)}")
            return {"error": str(e)}

analysis_service = AnalysisService()
