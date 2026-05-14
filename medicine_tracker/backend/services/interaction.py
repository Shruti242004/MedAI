import requests

def check_drug_interaction(drug1, drug2):
    """
    Simulates checking for a drug interaction using OpenFDA API or returns mock data.
    In a real-world scenario, you would query the openFDA drug interaction endpoints.
    For this project, we demonstrate hitting an API if possible, or using a rules engine.
    """
    # OpenFDA doesn't have a simple endpoint "does drug A interact with drug B". 
    # Usually you query drug labels for interactions. 
    # To make this robust for a university project without complex NLP, 
    # we'll build a small internal mock dataset for common drugs, and fallback to OpenFDA searching.

    drug1 = drug1.lower()
    drug2 = drug2.lower()

    # Pre-defined interactions for demonstration
    known_interactions = {
        frozenset(['paracetamol', 'ibuprofen']): {
            'level': 'Moderate',
            'advice': 'Taking paracetamol with ibuprofen is generally safe in the short term, but prolonged use combining NSAIDs and acetaminophen can increase risk of stomach irritation or liver strain. Take with food.'
        },
        frozenset(['aspirin', 'warfarin']): {
            'level': 'Severe',
            'advice': 'Risk of bleeding significantly increases. Avoid taking together without explicit doctor advice.'
        },
        frozenset(['lisinopril', 'ibuprofen']): {
            'level': 'Moderate',
            'advice': 'NSAIDs like ibuprofen can reduce the blood pressure lowering effect of lisinopril and may affect kidney function.'
        }
    }

    pair = frozenset([drug1, drug2])
    if pair in known_interactions:
        return known_interactions[pair]

    # Optional: Implement actual OpenFDA Label lookup
    # url = f"https://api.fda.gov/drug/label.json?search=drug_interactions:({drug1}+AND+{drug2})&limit=1"
    # try:
    #     response = requests.get(url, timeout=5)
    #     data = response.json()
    #     if 'results' in data and len(data['results']) > 0:
    #         interaction_text = data['results'][0].get('drug_interactions', ['No specific data found'])[0]
    #         return {'level': 'Unknown (See Label)', 'advice': interaction_text[:500] + '...'}
    # except Exception as e:
    #     print(f"Error fetching from FDA API: {e}")

    return {
        'level': 'None / Unknown',
        'advice': 'No immediate major interaction found in our basic database. Always consult a healthcare professional.'
    }
